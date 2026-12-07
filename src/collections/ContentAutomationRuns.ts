import type { CollectionAfterChangeHook, CollectionConfig } from 'payload'
import { authenticated } from '@/access/authenticated'
import { publishPrivateContentAsset } from '@/lib/content-automation/publish-assets'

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

  const getRelationId = (value: unknown): number | null => {
    if (typeof value === 'number' && Number.isSafeInteger(value)) return value
    if (value && typeof value === 'object' && 'id' in value) {
      const id = (value as { id?: unknown }).id
      return typeof id === 'number' && Number.isSafeInteger(id) ? id : null
    }
    return null
  }

  const coverPrompt = typeof doc.coverPrompt === 'string' ? doc.coverPrompt.trim() : ''
  const coverAssetId = getRelationId(doc.coverAsset)
  const rawPresentationAssets: unknown[] = Array.isArray(doc.presentationAssets)
    ? (doc.presentationAssets as unknown[])
    : []
  const validPresentationAssetIds = rawPresentationAssets
    .map((asset: unknown): number | null => getRelationId(asset))
    .filter((id: number | null): id is number => id !== null)
  const presentationAssetIds: number[] = [...new Set(validPresentationAssetIds)]
  const postId = getRelationId(doc.generatedPost)

  if (coverPrompt && !coverAssetId && doc.contentType !== 'slides_only') {
    throw new Error('This run requested an AI cover image. Upload or attach a cover image before approving it.')
  }

  if (doc.contentType !== 'slides_only' && !postId) {
    throw new Error('This run has no generated article. Retry generation or create and attach the article draft before approving it.')
  }
  if (doc.contentType !== 'article' && presentationAssetIds.length === 0) {
    throw new Error('This run has no PowerPoint file. Upload or attach the presentation before approving it.')
  }

  try {
    let publicCoverMediaId: number | null = null
    const publicPresentationIds: number[] = []
    const presentationRecordIds: number[] = []

    // Promote private assets only at approval time. A slides-only run has no
    // article, but its deck still becomes a public presentation record.
    if (coverAssetId) {
      publicCoverMediaId = await publishPrivateContentAsset(req.payload, coverAssetId, 'cover')
    }

    for (const assetId of presentationAssetIds) {
      publicPresentationIds.push(
        await publishPrivateContentAsset(req.payload, assetId, 'presentation'),
      )
    }

    if (postId) {
      const currentPost = (await req.payload.findByID({
        collection: 'posts',
        id: postId,
        locale: 'fa',
        depth: 0,
        overrideAccess: true,
        req,
      })) as unknown as { meta?: Record<string, unknown> | null }

      await req.payload.update({
        collection: 'posts',
        id: postId,
        locale: 'fa',
        overrideAccess: true,
        req,
        data: {
          ...(publicCoverMediaId
            ? {
                heroImage: publicCoverMediaId,
                // Merge instead of replacing the SEO group, so the generated
                // title and description are preserved.
                meta: { ...(currentPost.meta || {}), image: publicCoverMediaId },
              }
            : {}),
          downloadablePresentations: publicPresentationIds,
          _status: 'published',
          publishedAt: new Date().toISOString(),
        } as never,
      })
    }

    if (doc.contentType !== 'article' && publicPresentationIds.length > 0) {
      const slidesByLocale = (doc.slidesByLocale || {}) as Record<
        string,
        Array<{ title?: string; subtitle?: string }>
      >

      for (const mediaId of publicPresentationIds) {
        const media = (await req.payload.findByID({
          collection: 'media',
          id: mediaId,
          depth: 0,
          overrideAccess: true,
          req,
        })) as unknown as { filename?: string | null }
        const localeMatch = /-(fa|en|ar)\.pptx$/i.exec(media.filename || '')
        const locale = (localeMatch?.[1]?.toLowerCase() || 'fa') as 'fa' | 'en' | 'ar'
        const slides = Array.isArray(slidesByLocale[locale]) ? slidesByLocale[locale] : []
        const title = slides[0]?.title?.trim() || doc.title
        const description =
          slides[0]?.subtitle?.trim() || (doc as unknown as { topic?: string }).topic || ''
        const slug = 'ai-deck-' + doc.id + '-' + locale

        const existingPresentation = await req.payload.find({
          collection: 'presentations',
          where: { slug: { equals: slug } },
          limit: 1,
          overrideAccess: true,
          req,
        })

        const presentationData = {
          title,
          slug,
          description,
          locale,
          file: mediaId,
          ...(publicCoverMediaId ? { coverImage: publicCoverMediaId } : {}),
          ...(postId ? { relatedPost: postId } : {}),
          publishedAt: new Date().toISOString(),
        }

        const presentation = existingPresentation.docs[0]
          ? await req.payload.update({
              collection: 'presentations',
              id: existingPresentation.docs[0].id,
              locale,
              overrideAccess: true,
              req,
              data: presentationData as never,
            })
          : await req.payload.create({
              collection: 'presentations',
              locale,
              overrideAccess: true,
              req,
              data: presentationData as never,
            })

        presentationRecordIds.push(Number(presentation.id))
      }
    }

    const publicArticlePublished = Boolean(postId)
    const published = publicArticlePublished || presentationRecordIds.length > 0
    await req.payload.update({
      collection: 'content-automation-runs',
      id: doc.id,
      overrideAccess: true,
      req,
      data: {
        status: published ? 'published' : 'approved',
        presentationRecords: presentationRecordIds,
        approvedAt: new Date().toISOString(),
        approvedBy: req.user?.id,
        publishedAt: published ? new Date().toISOString() : null,
        errorMessage: null,
      },
    })

    const sourcePlanId = getRelationId(doc.plan)
    if (sourcePlanId) {
      await req.payload.update({
        collection: 'content-automation-plans',
        id: sourcePlanId,
        overrideAccess: true,
        req,
        data: {
          lastRunStatus: published ? 'published' : 'approved / private assets',
        },
      })
    }

    req.payload.logger.info({
      runId: doc.id,
      postId: postId || null,
      presentationRecordIds,
      approvedBy: req.user?.id || null,
      msg: published
        ? 'AI-generated content and its approved assets were published.'
        : 'AI-generated run was approved with private assets only.',
    })

    return doc
  } catch (error) {
    // Do not leave a run stuck in "approved" when public asset promotion or
    // article publication fails. An administrator can correct the asset and
    // approve the run again.
    await req.payload.update({
      collection: 'content-automation-runs',
      id: doc.id,
      overrideAccess: true,
      req,
      data: {
        status: 'awaiting_review',
        errorMessage: error instanceof Error ? error.message.slice(0, 4000) : 'Could not publish approved content.',
      },
    }).catch((rollbackError) => {
      req.payload.logger.error({
        err: rollbackError,
        runId: doc.id,
        msg: 'Could not roll back the content run after approval failed.',
      })
    })
    throw error
  }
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
      name: 'coverAsset',
      type: 'relationship',
      relationTo: 'content-automation-assets',
      label: { fa: 'تصویر شاخص خصوصی', en: 'Private cover image', ar: 'صورة غلاف خاصة' },
    },
    {
      name: 'presentationAssets',
      type: 'relationship',
      relationTo: 'content-automation-assets',
      hasMany: true,
      label: { fa: 'فایل‌های ارائه خصوصی', en: 'Private presentation files', ar: 'ملفات العروض الخاصة' },
    },
    {
      name: 'presentationRecords',
      type: 'relationship',
      relationTo: 'presentations',
      hasMany: true,
      label: { fa: 'ارائه‌های عمومی', en: 'Public presentation records', ar: 'سجلات العروض العامة' },
      admin: { readOnly: true, position: 'sidebar' },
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
