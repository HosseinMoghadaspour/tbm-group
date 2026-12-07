import type { CollectionAfterChangeHook, CollectionConfig } from 'payload'
import { authenticated } from '@/access/authenticated'

const websiteGroup = {
  fa: 'استودیوی هوشمند محتوا',
  en: 'AI Content Studio',
  ar: 'استوديو المحتوى الذكي',
}

const retryFailedRun: CollectionAfterChangeHook = async ({ doc, previousDoc, operation, req }) => {
  if (operation !== 'update' || !doc.retryNow || previousDoc?.retryNow) return doc

  if (doc.status !== 'failed') {
    await req.payload.update({
      collection: 'content-automation-runs',
      id: doc.id,
      overrideAccess: true,
      req,
      data: { retryNow: false },
    })
    return doc
  }

  await req.payload.update({
    collection: 'content-automation-runs',
    id: doc.id,
    overrideAccess: true,
    req,
    data: {
      status: 'queued',
      retryNow: false,
      errorMessage: null,
    },
  })

  try {
    await req.payload.jobs.queue({
      task: 'generateContentRun',
      input: { runId: String(doc.id) },
      queue: 'content-automation',
    })
  } catch (error) {
    await req.payload.update({
      collection: 'content-automation-runs',
      id: doc.id,
      overrideAccess: true,
      req,
      data: {
        status: 'failed',
        errorMessage: error instanceof Error ? error.message.slice(0, 4000) : 'Could not queue the retry.',
      },
    })
    throw error
  }

  const planId = doc.plan && typeof doc.plan === 'object' ? doc.plan.id : doc.plan
  if (planId) {
    await req.payload.update({
      collection: 'content-automation-plans',
      id: planId,
      overrideAccess: true,
      req,
      data: {
        lastRunAt: new Date().toISOString(),
        lastRunStatus: 'queued / retry',
      },
    })
  }

  req.payload.logger.info({ runId: doc.id, msg: 'Failed AI content run manually re-queued.' })
  return doc
}

const publishApprovedContent: CollectionAfterChangeHook = async ({
  doc,
  previousDoc,
  operation,
  req,
}) => {
  if (operation !== 'update' || doc.status !== 'approved' || previousDoc?.status === 'approved') {
    return doc
  }

  const coverPrompt = typeof doc.coverPrompt === 'string' ? doc.coverPrompt.trim() : ''
  const coverMediaId = doc.coverMedia && typeof doc.coverMedia === 'object'
    ? doc.coverMedia.id
    : doc.coverMedia

  if (coverPrompt && !coverMediaId && doc.contentType !== 'slides_only') {
    throw new Error('This run requested an AI cover image. Upload or attach a cover image before approving it.')
  }

  const postId =
    doc.generatedPost && typeof doc.generatedPost === 'object'
      ? doc.generatedPost.id
      : doc.generatedPost

  const presentationIds = Array.isArray(doc.presentationFiles)
    ? doc.presentationFiles
        .map((item: unknown) => {
          if (typeof item === 'number') return item
          if (item && typeof item === 'object' && 'id' in item) {
            const id = (item as { id?: unknown }).id
            return typeof id === 'number' ? id : null
          }
          return null
        })
        .filter((id: number | null): id is number => id !== null)
    : []

  if (doc.contentType !== 'slides_only' && !postId) {
    throw new Error('This run has no generated article. Retry generation or create and attach the article draft before approving it.')
  }
  if (doc.contentType !== 'article' && presentationIds.length === 0) {
    throw new Error('This run has no PowerPoint file. Upload or attach the presentation before approving it.')
  }

  // Only assets attached to a real public article become publicly readable.
  // A slides-only package remains private in Media while still being accessible
  // to authenticated admins from the review record.
  const mediaIdsToPublish = postId
    ? [...new Set([coverMediaId, ...presentationIds].filter((id): id is number => typeof id === 'number'))]
    : []
  for (const mediaId of mediaIdsToPublish) {
    await req.payload.update({
      collection: 'media',
      id: mediaId,
      overrideAccess: true,
      req,
      data: { privateUntilApproved: false },
    })
  }

  if (postId) {
    await req.payload.update({
      collection: 'posts',
      id: postId,
      locale: 'fa',
      overrideAccess: true,
      req,
      data: {
        ...(coverMediaId ? { heroImage: coverMediaId, meta: { image: coverMediaId } } : {}),
        downloadablePresentations: presentationIds,
        _status: 'published',
        publishedAt: new Date().toISOString(),
      } as never,
    })
  }

  await req.payload.update({
    collection: 'content-automation-runs',
    id: doc.id,
    overrideAccess: true,
    req,
    data: {
      status: 'published',
      approvedAt: new Date().toISOString(),
      approvedBy: req.user?.id,
      publishedAt: postId ? new Date().toISOString() : null,
    },
  })

  const sourcePlanId = doc.plan && typeof doc.plan === 'object' ? doc.plan.id : doc.plan
  if (sourcePlanId) {
    await req.payload.update({
      collection: 'content-automation-plans',
      id: sourcePlanId,
      overrideAccess: true,
      req,
      data: { lastRunStatus: 'published' },
    })
  }

  req.payload.logger.info({
    runId: doc.id,
    postId: postId || null,
    approvedBy: req.user?.id || null,
    msg: 'AI-generated content approved by an admin and published.',
  })

  return doc
}

export const ContentAutomationRuns: CollectionConfig = {
  slug: 'content-automation-runs',
  labels: {
    singular: { fa: 'خروجی تولید محتوا', en: 'Generated content run', ar: 'عملية إنشاء محتوى' },
    plural: { fa: 'خروجی‌های تولید محتوا', en: 'Generated content runs', ar: 'عمليات إنشاء المحتوى' },
  },
  admin: {
    useAsTitle: 'title',
    group: websiteGroup,
    defaultColumns: ['title', 'status', 'contentType', 'generatedPost', 'createdAt'],
    description: 'Review AI-generated articles, cover images and editable slides. Approving a run publishes its linked draft article.',
  },
  access: {
    create: authenticated,
    read: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    { name: 'title', type: 'text', required: true, label: { fa: 'عنوان اجرا', en: 'Run title', ar: 'عنوان العملية' } },
    {
      name: 'plan',
      type: 'relationship',
      relationTo: 'content-automation-plans',
      label: { fa: 'برنامه مبدأ', en: 'Source plan', ar: 'الخطة المصدر' },
      admin: { readOnly: true },
    },
    {
      name: 'createdBy',
      type: 'relationship',
      relationTo: 'users',
      label: { fa: 'ایجادکننده اجرا', en: 'Created by', ar: 'أنشأ العملية' },
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'queued',
      required: true,
      label: { fa: 'وضعیت بازبینی', en: 'Review status', ar: 'حالة المراجعة' },
      options: [
        { label: 'در صف اجرا', value: 'queued' },
        { label: 'در حال تولید', value: 'generating' },
        { label: 'در انتظار بازبینی', value: 'awaiting_review' },
        { label: 'تأیید مدیر', value: 'approved' },
        { label: 'منتشرشده', value: 'published' },
        { label: 'ردشده', value: 'rejected' },
        { label: 'ناموفق', value: 'failed' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'contentType',
      type: 'select',
      label: { fa: 'نوع محتوا', en: 'Content type', ar: 'نوع المحتوى' },
      options: [
        { label: 'مقاله', value: 'article' },
        { label: 'مقاله + اسلاید', value: 'article_with_slides' },
        { label: 'فقط اسلاید', value: 'slides_only' },
      ],
      admin: { readOnly: true, position: 'sidebar' },
    },
    { name: 'topic', type: 'text', label: { fa: 'موضوع', en: 'Topic', ar: 'الموضوع' }, admin: { readOnly: true } },
    {
      name: 'dedupeKey',
      type: 'text',
      unique: true,
      index: true,
      admin: { readOnly: true, position: 'sidebar', hidden: true },
    },
    {
      name: 'trigger',
      type: 'select',
      defaultValue: 'scheduled',
      options: [
        { label: 'زمان‌بندی‌شده', value: 'scheduled' },
        { label: 'اجرای دستی مدیر', value: 'manual' },
      ],
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'scheduledFor',
      type: 'date',
      label: { fa: 'زمان برنامه‌ریزی‌شده', en: 'Scheduled for', ar: 'موعد التنفيذ' },
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'generatedPost',
      type: 'relationship',
      relationTo: 'posts',
      label: { fa: 'مقاله پیش‌نویس', en: 'Generated draft article', ar: 'مسودة المقال' },
      admin: { description: 'Open and edit the linked draft before approving this run.' },
    },
    {
      name: 'coverMedia',
      type: 'relationship',
      relationTo: 'media',
      label: { fa: 'تصویر شاخص', en: 'Cover image', ar: 'صورة الغلاف' },
    },
    {
      name: 'presentationFiles',
      type: 'relationship',
      relationTo: 'media',
      hasMany: true,
      label: { fa: 'فایل‌های ارائه', en: 'Presentation files', ar: 'ملفات العرض' },
    },
    {
      name: 'imageStatus',
      type: 'select',
      label: { fa: 'وضعیت تولید تصویر', en: 'Image generation status', ar: 'حالة إنشاء الصورة' },
      options: [
        { label: 'تولید نشده', value: 'not_requested' },
        { label: 'تولید شد', value: 'generated' },
        { label: 'کلید API تنظیم نشده', value: 'missing_configuration' },
        { label: 'خطا در تولید', value: 'failed' },
      ],
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'coverPrompt',
      type: 'textarea',
      label: { fa: 'پرامپت تصویر', en: 'Cover image prompt', ar: 'تعليمات صورة الغلاف' },
      admin: { readOnly: true },
    },
    {
      name: 'slidesByLocale',
      type: 'json',
      label: { fa: 'متن اسلایدها به تفکیک زبان', en: 'Slides by language', ar: 'الشرائح حسب اللغة' },
      admin: { description: 'Editable slide outline and speaker notes for each generated language.' },
    },
    {
      name: 'aiProvider',
      type: 'text',
      label: { fa: 'ارائه‌دهنده هوش مصنوعی', en: 'AI provider', ar: 'مزود الذكاء الاصطناعي' },
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'aiModel',
      type: 'text',
      label: { fa: 'مدل تولیدکننده', en: 'Generation model', ar: 'نموذج الإنشاء' },
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'generatedAt',
      type: 'date',
      label: { fa: 'زمان تولید', en: 'Generated at', ar: 'وقت الإنشاء' },
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'approvedBy',
      type: 'relationship',
      relationTo: 'users',
      label: { fa: 'تأییدکننده', en: 'Approved by', ar: 'تمت الموافقة بواسطة' },
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'approvedAt',
      type: 'date',
      label: { fa: 'زمان تأیید', en: 'Approved at', ar: 'وقت الموافقة' },
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'publishedAt',
      type: 'date',
      label: { fa: 'زمان انتشار', en: 'Published at', ar: 'وقت النشر' },
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'reviewNotes',
      type: 'textarea',
      label: { fa: 'یادداشت مدیر', en: 'Admin review notes', ar: 'ملاحظات المدير' },
    },
    {
      name: 'retryNow',
      type: 'checkbox',
      defaultValue: false,
      label: { fa: 'تلاش دوباره برای اجرای ناموفق', en: 'Retry failed generation', ar: 'إعادة محاولة الإنشاء الفاشل' },
      admin: { description: 'Check and save to queue this failed run again.' },
    },
    {
      name: 'errorMessage',
      type: 'textarea',
      label: { fa: 'شرح خطا', en: 'Error details', ar: 'تفاصيل الخطأ' },
      admin: { readOnly: true },
    },
  ],
  hooks: {
    afterChange: [retryFailedRun, publishApprovedContent],
  },
  timestamps: true,
}
