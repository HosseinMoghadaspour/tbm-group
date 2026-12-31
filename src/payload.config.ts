import { postgresAdapter } from '@payloadcms/db-postgres'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { ar } from '@payloadcms/translations/languages/ar'
import { en } from '@payloadcms/translations/languages/en'
import { fa } from '@payloadcms/translations/languages/fa'
import sharp from 'sharp'
import path from 'path'
import { buildConfig, type Endpoint, type PayloadRequest } from 'payload'
import { fileURLToPath } from 'url'

import { Categories } from './collections/Categories'
import { ChatConversations } from './collections/ChatConversations'
import { AnalyticsEvents } from './collections/AnalyticsEvents'
import { AiGenerations } from './collections/AiGenerations'
import { ContentAutomationPlans } from './collections/ContentAutomationPlans'
import { ContentAutomationAssets } from './collections/ContentAutomationAssets'
import { ContentAutomationRuns } from './collections/ContentAutomationRuns'
import { Leads } from './collections/Leads'
import { PhoneCalls } from './collections/PhoneCalls'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Posts } from './collections/Posts'
import { Presentations } from './collections/Presentations'
import { Videos } from './collections/Videos'
import { SitePages } from './collections/SitePages'
import { Products } from './collections/Products'
import { Subscribers } from './collections/Subscribers'
import { ContentAISettings } from './globals/ContentAISettings/config'
import { VideoSettings } from './globals/VideoSettings/config'
import { AdvisorSettings } from './globals/AdvisorSettings/config'
import { HomePage } from './globals/HomePage/config'
import { ProductCategories } from './globals/ProductCategories/config'
import { Users } from './collections/Users'
import { Footer } from './Footer/config'
import { Header } from './Header/config'
import { plugins } from './plugins'
import { defaultLexical } from '@/fields/defaultLexical'
import { CONTENT_AUTOMATION_QUEUE, GenerateContentRunTask, PollContentAutomationTask } from './lib/content-automation/tasks'
import { AI_PUBLISH_QUEUE, ApplyScheduledAiGenerationTask } from './lib/ai/tasks'
import { TELEFONCHI_SYNC_QUEUE, SyncTelefonchiCallsTask } from './lib/integrations/tasks'
import { resendEmailAdapter } from './lib/marketing/emailAdapter'
import { marketingMetricsEndpoint } from './endpoints/marketingMetrics'
import { marketingConfigEndpoint } from './endpoints/marketingConfig'

const contentAutomationEnabled = process.env.CONTENT_AUTOMATION_ENABLED === 'true'
const contentAutomationSchedulerInstance = process.env.CONTENT_AUTOMATION_SCHEDULER_INSTANCE === 'true'
// Vercel/serverless has no long-lived process for Payload's autoRun scheduler.
const serverlessDeployment = process.env.VERCEL === '1'
const mediaBlobToken = process.env.MEDIA_BLOB_READ_WRITE_TOKEN?.trim()
const privateAssetsBlobToken = process.env.PRIVATE_ASSETS_BLOB_READ_WRITE_TOKEN?.trim()

// Local development can still use Payload's disk storage, but those localhost URLs
// cannot be fetched by social platforms. Warn early so developers configure Blob.
if (!serverlessDeployment && !mediaBlobToken) {
  console.warn(
    '[media-storage] MEDIA_BLOB_READ_WRITE_TOKEN is not set. Media uploads will use local disk and cannot be published to external social platforms. Configure the Vercel Blob token in .env.local and restart the dev server.',
  )
}

// Vercel instances have ephemeral filesystems. Fail closed if either durable
// storage target is missing instead of silently falling back to local disk.
if (serverlessDeployment && !mediaBlobToken) {
  throw new Error('MEDIA_BLOB_READ_WRITE_TOKEN is required on Vercel for public site media.')
}
if (serverlessDeployment && !privateAssetsBlobToken) {
  throw new Error('PRIVATE_ASSETS_BLOB_READ_WRITE_TOKEN is required on Vercel for private AI assets.')
}

const blobStoragePlugins = [
  vercelBlobStorage({
    // Keep storage metadata in the Payload schema even when CI has no Blob credentials.
    alwaysInsertFields: true,
    enabled: Boolean(mediaBlobToken),
    collections: {
      media: {
        prefix: 'media',
        // This collection already has public read access. Direct Blob URLs
        // avoid routing every image/video through a serverless function.
        disablePayloadAccessControl: true,
      },
    },
    token: mediaBlobToken || '',
    clientUploads: true,
    addRandomSuffix: true,
  }),
]

// Payload's serverURL is used for admin metadata, CSRF and absolute API URLs.
// Prefer the explicit public URL, but ignore a leftover localhost value on
// Vercel and fall back to the deployment's production URL.
const payloadServerURL = (() => {
  const configured = process.env.NEXT_PUBLIC_SERVER_URL?.trim()
  const configuredIsLocal = configured
    ? /(?:localhost|127\.0\.0\.1)/i.test(configured)
    : false
  if (configured && !(serverlessDeployment && configuredIsLocal)) {
    return configured.replace(/\/+$/, '')
  }

  const vercelProduction = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim()
  if (vercelProduction) {
    return (vercelProduction.startsWith('http')
      ? vercelProduction
      : 'https://' + vercelProduction
    ).replace(/\/+$/, '')
  }

  const vercelDeployment = process.env.VERCEL_URL?.trim()
  if (vercelDeployment) {
    return (vercelDeployment.startsWith('http')
      ? vercelDeployment
      : 'https://' + vercelDeployment
    ).replace(/\/+$/, '')
  }

  return configured?.replace(/\/+$/, '') || 'http://localhost:3000'
})()

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const advisorMetricsEndpoint: Endpoint = {
  path: '/advisor/metrics',
  method: 'get',
  handler: async (req) => {
    if (!req.user) {
      return Response.json({ error: 'Authentication required.' }, { status: 401 })
    }

    const countLeads = async (where?: Record<string, unknown>) => {
      const result = await req.payload.count({
        collection: 'leads',
        ...(where ? { where: where as never } : {}),
        overrideAccess: true,
        req,
      })
      return result.totalDocs
    }

    const now = new Date()
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString()
    const dueFollowUpWhere = {
      and: [
        { nextFollowUpAt: { less_than_equal: now.toISOString() } },
        { status: { not_in: ['won', 'lost', 'disqualified', 'closed'] } },
      ],
    }

    const stages = [
      'new',
      'contacted',
      'qualified',
      'quoted',
      'negotiation',
      'won',
      'lost',
      'nurture',
      'disqualified',
      'closed',
    ] as const

    const [
      totalLeads,
      last30Days,
      hotLeads,
      warmLeads,
      technicalLeads,
      informationLeads,
      overdueFollowUps,
      wonLeads,
      lostLeads,
      stageCounts,
    ] = await Promise.all([
      countLeads(),
      countLeads({ createdAt: { greater_than_equal: thirtyDaysAgo } }),
      countLeads({ leadScore: { equals: 'HOT' } }),
      countLeads({ leadScore: { equals: 'WARM' } }),
      countLeads({ leadScore: { equals: 'TECHNICAL' } }),
      countLeads({ leadScore: { equals: 'INFORMATION' } }),
      countLeads(dueFollowUpWhere),
      countLeads({ status: { equals: 'won' } }),
      countLeads({ status: { equals: 'lost' } }),
      Promise.all(
        stages.map(async (stage) => [stage, await countLeads({ status: { equals: stage } })] as const),
      ),
    ])

    const decidedLeads = wonLeads + lostLeads
    const winRate = decidedLeads > 0 ? Math.round((wonLeads / decidedLeads) * 100) : null

    return Response.json(
      {
        totalLeads,
        last30Days,
        hotLeads,
        warmLeads,
        technicalLeads,
        informationLeads,
        overdueFollowUps,
        wonLeads,
        lostLeads,
        winRate,
        stages: Object.fromEntries(stageCounts),
      },
      { headers: { 'Cache-Control': 'private, no-store' } },
    )
  },
}

export default buildConfig({
  admin: {
    theme: 'dark',
    meta: {
      titleSuffix: ' — TBM Admin',
      description: 'پنل مدیریت گروه صنعتی TBM',
    },
    components: {
      // The `BeforeLogin` component renders a message that you see while logging into your admin panel.
      // Feel free to delete this at any time. Simply remove the line below.
      beforeLogin: ['@/components/BeforeLogin'],
      Nav: '@/components/AdminNav#AdminNav',
      // The curated dashboard replaces Payload's default collection cards so editors
      // get one clear, simple entry point instead of a duplicated grid.
      views: {
        dashboard: {
          Component: '@/components/AdminDashboard#default',
        },
        contentStudio: {
          Component: '@/components/AdminStudio#default',
          path: '/content-studio',
          meta: {
            title: 'استودیو محتوا',
          },
        },
        chatSettings: {
          Component: '@/components/AdminChatSettings#default',
          path: '/chat-settings',
          meta: {
            title: 'مدیریت چت',
          },
        },
        videoSettings: {
          Component: '@/components/AdminVideoSettings#default',
          path: '/video-settings',
          meta: {
            title: 'تنظیمات ویدیو',
          },
        },
        telefonchiPage: {
          Component: '@/components/AdminTelefonchi#default',
          path: '/telefonchi',
          meta: {
            title: 'تلفنچی',
          },
        },
        didarPage: {
          Component: '@/components/AdminDidar#default',
          path: '/didar',
          meta: {
            title: 'دیدار CRM',
          },
        },
        marketingTools: {
          Component: '@/components/MarketingTools#default',
          path: '/marketing-tools',
          meta: {
            title: 'Marketing tools',
          },
        },
        videoStudio: {
          Component: '@/components/VideoStudio#default',
          path: '/video-studio',
          meta: {
            title: 'Video studio',
          },
        },
        aiQueue: {
          Component: '@/components/AIQueue#default',
          path: '/ai-queue',
          meta: {
            title: 'AI content queue',
          },
        },
      },
      graphics: {
        Logo: '@/components/AdminBranding#AdminLogo',
        Icon: '@/components/AdminBranding#AdminIcon',
      },
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
    user: Users.slug,
    livePreview: {
      breakpoints: [
        {
          label: 'Mobile',
          name: 'mobile',
          width: 375,
          height: 667,
        },
        {
          label: 'Tablet',
          name: 'tablet',
          width: 768,
          height: 1024,
        },
        {
          label: 'Desktop',
          name: 'desktop',
          width: 1440,
          height: 900,
        },
      ],
    },
  },
  i18n: {
    supportedLanguages: { ar, en, fa },
    fallbackLanguage: 'fa',
    translations: {
      fa: {
        general: {
          language: 'زبان رابط پنل',
          locale: 'زبان محتوا',
        },
        'plugin-seo': {
          characterCount: '{{current}} از {{minLength}}–{{maxLength}} کاراکتر ',
          charactersLeftOver: '{{characters}} کاراکتر بیش از حد مجاز',
          charactersToGo: '{{characters}} کاراکتر باقی مانده',
          charactersTooMany: 'بیش از حد مجاز',
          lengthTipDescription:
            'توضیحات متا باید بین {{minLength}} تا {{maxLength}} کاراکتر باشد. برای کمک در نوشتن توضیحات باکیفیت، راهنمای سئو را ببینید. ',
          lengthTipTitle:
            'عنوان متا باید بین {{minLength}} تا {{maxLength}} کاراکتر باشد. برای کمک در نوشتن عنوان باکیفیت، راهنمای سئو را ببینید. ',
          previewDescription:
            'این پیش‌نمایش تقریبی است؛ نتیجه نهایی در موتورهای جستجو ممکن است متفاوت باشد.',
        },
      },
      en: {
        general: {
          language: 'Interface language',
          locale: 'Content language',
        },
      },
      ar: {
        general: {
          language: 'لغة الواجهة',
          locale: 'لغة المحتوى',
        },
      },
    },
  },
  // This config helps us configure global or default features that the other editors can inherit
  editor: defaultLexical,
  localization: {
    defaultLocale: 'fa',
    fallback: true,
    locales: [
      { code: 'fa', label: 'فارسی', rtl: true },
      { code: 'en', label: 'English', rtl: false },
      { code: 'ar', label: 'العربية', rtl: true },
    ],
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL,
    },
  }),
  collections: [
    SitePages,
    Products,
    Pages,
    Posts,
    Presentations,
    Videos,
    Media,
    Categories,
    ContentAutomationPlans,
    ContentAutomationRuns,
    ContentAutomationAssets,
    AnalyticsEvents,
    AiGenerations,
    Subscribers,
    Leads,
    PhoneCalls,
    ChatConversations,
    Users,
  ],
  endpoints: [advisorMetricsEndpoint, marketingMetricsEndpoint, marketingConfigEndpoint],
  cors: [payloadServerURL].filter(Boolean),
  globals: [HomePage, Header, Footer, ProductCategories, ContentAISettings, VideoSettings, AdvisorSettings],
  plugins: [...plugins, ...blobStoragePlugins],
  secret: process.env.PAYLOAD_SECRET,
  serverURL: payloadServerURL,
  // Register the adapter even when the key is absent. Email attempts then fail
  // explicitly instead of Payload logging message bodies to serverless console.
  email: resendEmailAdapter,
  sharp,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  jobs: {
    access: {
      run: ({ req }: { req: PayloadRequest }): boolean => {
        // Allow logged in users to execute this endpoint (default)
        if (req.user) return true

        const secret = process.env.CRON_SECRET
        if (!secret) return false

        // If there is no logged in user, then check
        // for the Vercel Cron secret to be present in the Authorization header:
        const authHeader = req.headers.get('authorization')
        return authHeader === `Bearer ${secret}`
      },
    },
    tasks: [PollContentAutomationTask, GenerateContentRunTask, ApplyScheduledAiGenerationTask, SyncTelefonchiCallsTask],
    // Payload's autoRun needs a long-lived Node process. The default queue runs
    // scheduled publishing, and the AI queue applies admin-scheduled content.
    // The content-automation queue is gated to a single scheduler instance.
    autoRun: serverlessDeployment
      ? []
      : [
          { cron: '* * * * *', queue: 'default', limit: 10 },
          { cron: '* * * * *', queue: AI_PUBLISH_QUEUE, limit: 5 },
          { cron: '*/10 * * * *', queue: TELEFONCHI_SYNC_QUEUE, limit: 1 },
          ...(contentAutomationEnabled && contentAutomationSchedulerInstance
            ? [{ cron: '* * * * *', queue: CONTENT_AUTOMATION_QUEUE, limit: 3 }]
            : []),
        ],
  },
})
