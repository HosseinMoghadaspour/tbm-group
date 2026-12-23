import type { CollectionAfterChangeHook, CollectionConfig } from 'payload'
import { authenticated } from '@/access/authenticated'
import { publishPrivateContentAsset } from '@/lib/content-automation/publish-assets'
import { aiGroup } from './adminGroups'
import { jalaliDateField } from '@/fields/jalaliDateField'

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
    throw new Error('This run requested an AI cover image. Generate the cover again before approving the run; direct uploads to the private AI asset collection are disabled.')
  }

  if (doc.contentType !== 'slides_only' && !postId) {
    throw new Error('This run has no generated article. Retry generation or create and attach the article draft before approving it.')
  }
  if (doc.contentType !== 'article' && presentationAssetIds.length === 0) {
    throw new Error('This run has no PowerPoint file. Generate a presentation before approving the run; direct uploads to the private AI asset collection are disabled.')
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
    group: aiGroup,
    defaultColumns: ['title', 'status', 'contentType', 'generatedPost', 'generatedAt'],
    listSearchableFields: ['title', 'topic'],
    description: {
      fa: 'خروجی هوش مصنوعی شامل مقاله، تصویر شاخص و اسلایدها. ابتدا مقاله پیش‌نویس و فایل‌ها را بررسی کنید، سپس وضعیت را روی «تأیید مدیر» بگذارید تا محتوا منتشر شود.',
      en: 'AI-generated articles, cover images and slides. Review the draft article and files, then set the status to Approved to publish.',
      ar: 'مقالات وصور غلاف وشرائح منشأة بالذكاء الاصطناعي. راجع المسودة والملفات ثم اضبط الحالة على «موافقة المدير» للنشر.',
    },
  },
  access: {
    create: authenticated,
    read: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      label: { fa: 'عنوان اجرا', en: 'Run title', ar: 'عنوان العملية' },
      admin: {
        description: {
          fa: 'عنوان موضوعی که این خروجی برای آن تولید شده است.',
          en: 'The topic this run was generated for.',
          ar: 'الموضوع الذي أُنتجت له هذه العملية.',
        },
      },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: { fa: 'بازبینی محتوا', en: 'Content review', ar: 'مراجعة المحتوى' },
          fields: [
            {
              name: 'topic',
              type: 'text',
              label: { fa: 'موضوع', en: 'Topic', ar: 'الموضوع' },
              admin: { readOnly: true },
            },
            {
              name: 'generatedPost',
              type: 'relationship',
              relationTo: 'posts',
              label: { fa: 'مقاله پیش‌نویس', en: 'Generated draft article', ar: 'مسودة المقال' },
              admin: {
                description: {
                  fa: 'قبل از تأیید، این مقاله پیش‌نویس را باز کنید و متن، تصویر و دسته‌بندی را بررسی کنید.',
                  en: 'Open and edit the linked draft before approving this run.',
                  ar: 'افتح المسودة وحرّرها قبل الموافقة على العملية.',
                },
              },
            },
            {
              name: 'coverAsset',
              type: 'relationship',
              relationTo: 'content-automation-assets',
              label: { fa: 'تصویر شاخص خصوصی', en: 'Private cover image', ar: 'صورة غلاف خاصة' },
              admin: {
                description: {
                  fa: 'تصویر تولیدشده تا زمان تأیید در پوشه خصوصی می‌ماند.',
                  en: 'The generated image stays private until the run is approved.',
                  ar: 'تبقى الصورة المنشأة خاصة حتى الموافقة.',
                },
              },
            },
            {
              name: 'presentationAssets',
              type: 'relationship',
              relationTo: 'content-automation-assets',
              hasMany: true,
              label: { fa: 'فایل‌های ارائه خصوصی', en: 'Private presentation files', ar: 'ملفات العروض الخاصة' },
              admin: {
                description: {
                  fa: 'فایل‌های پاورپوینت تولیدشده. پس از تأیید به‌صورت عمومی منتشر می‌شوند.',
                  en: 'Generated PowerPoint files, published publicly after approval.',
                  ar: 'ملفات PowerPoint المنشأة، تُنشر علناً بعد الموافقة.',
                },
              },
            },
            {
              name: 'coverPrompt',
              type: 'textarea',
              label: { fa: 'پرامپت تصویر شاخص', en: 'Cover image prompt', ar: 'تعليمات صورة الغلاف' },
              admin: { readOnly: true },
            },
            {
              name: 'slidesByLocale',
              type: 'json',
              label: { fa: 'متن اسلایدها به تفکیک زبان', en: 'Slides by language', ar: 'الشرائح حسب اللغة' },
              admin: {
                description: {
                  fa: 'ساختار اسلایدها و یادداشت سخنران برای هر زبان. پیش از تأیید، متن‌ها را ویرایش کنید.',
                  en: 'Slide outline and speaker notes per language. Edit them before approving.',
                  ar: 'مخطط الشرائح وملاحظات المتحدث لكل لغة. حرّرها قبل الموافقة.',
                },
              },
            },
            {
              name: 'reviewNotes',
              type: 'textarea',
              label: { fa: 'یادداشت بازبینی مدیر', en: 'Admin review notes', ar: 'ملاحظات مراجعة المدير' },
              admin: {
                description: {
                  fa: 'یادداشت داخلی درباره کیفیت یا تغییرات لازم. در سایت نمایش داده نمی‌شود.',
                  en: 'Internal notes about quality or required changes. Never shown publicly.',
                  ar: 'ملاحظات داخلية حول الجودة أو التغييرات. لا تظهر علناً.',
                },
              },
            },
            {
              name: 'retryNow',
              type: 'checkbox',
              defaultValue: false,
              label: { fa: 'تلاش دوباره برای اجرای ناموفق', en: 'Retry failed generation', ar: 'إعادة محاولة الإنشاء الفاشل' },
              admin: {
                description: {
                  fa: 'فقط برای اجراهای ناموفق. تیک بزنید و ذخیره کنید تا دوباره در صف قرار بگیرد.',
                  en: 'Only for failed runs. Check and save to queue this run again.',
                  ar: 'للعمليات الفاشلة فقط. حدّد واحفظ لإعادة الجدولة.',
                },
              },
            },
            {
              name: 'errorMessage',
              type: 'textarea',
              label: { fa: 'شرح خطا', en: 'Error details', ar: 'تفاصيل الخطأ' },
              admin: { readOnly: true },
            },
          ],
        },
        {
          label: { fa: 'جزئیات فنی', en: 'Technical details', ar: 'التفاصيل الفنية' },
          fields: [
            {
              name: 'plan',
              type: 'relationship',
              relationTo: 'content-automation-plans',
              label: { fa: 'برنامه مبدأ', en: 'Source plan', ar: 'الخطة المصدر' },
              admin: { readOnly: true },
            },
            {
              name: 'trigger',
              type: 'select',
              defaultValue: 'scheduled',
              label: { fa: 'نحوه اجرا', en: 'Trigger', ar: 'طريقة التشغيل' },
              options: [
                { label: { fa: 'زمان‌بندی‌شده', en: 'Scheduled', ar: 'مجدول' }, value: 'scheduled' },
                { label: { fa: 'اجرای دستی مدیر', en: 'Manual admin run', ar: 'تشغيل يدوي' }, value: 'manual' },
              ],
              admin: { readOnly: true },
            },
            jalaliDateField({
              name: 'scheduledFor',
              type: 'date',
              label: { fa: 'زمان برنامه‌ریزی‌شده', en: 'Scheduled for', ar: 'موعد التنفيذ' },
              admin: { readOnly: true },
            }),
          ],
        },
      ],
    },
    {
      name: 'dedupeKey',
      type: 'text',
      unique: true,
      index: true,
      admin: { readOnly: true, position: 'sidebar', hidden: true },
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'queued',
      required: true,
      label: { fa: 'وضعیت بازبینی', en: 'Review status', ar: 'حالة المراجعة' },
      options: [
        { label: { fa: 'در صف اجرا', en: 'Queued', ar: 'في الانتظار' }, value: 'queued' },
        { label: { fa: 'در حال تولید', en: 'Generating', ar: 'جارٍ الإنشاء' }, value: 'generating' },
        { label: { fa: 'در انتظار بازبینی', en: 'Awaiting review', ar: 'بانتظار المراجعة' }, value: 'awaiting_review' },
        { label: { fa: 'تأیید مدیر', en: 'Approved', ar: 'موافقة المدير' }, value: 'approved' },
        { label: { fa: 'منتشرشده', en: 'Published', ar: 'منشور' }, value: 'published' },
        { label: { fa: 'ردشده', en: 'Rejected', ar: 'مرفوض' }, value: 'rejected' },
        { label: { fa: 'ناموفق', en: 'Failed', ar: 'فاشل' }, value: 'failed' },
      ],
      admin: {
        position: 'sidebar',
        description: {
          fa: 'برای انتشار، پس از بررسی مقاله و فایل‌ها این مقدار را روی «تأیید مدیر» بگذارید و ذخیره کنید.',
          en: 'To publish, review the article and files, then set this to Approved and save.',
          ar: 'للنشر، راجع المقال والملفات ثم اضبط الحالة على «موافقة المدير» واحفظ.',
        },
      },
    },
    {
      name: 'contentType',
      type: 'select',
      label: { fa: 'نوع محتوا', en: 'Content type', ar: 'نوع المحتوى' },
      options: [
        { label: { fa: 'مقاله', en: 'Article', ar: 'مقال' }, value: 'article' },
        { label: { fa: 'مقاله + اسلاید', en: 'Article + slides', ar: 'مقال + شرائح' }, value: 'article_with_slides' },
        { label: { fa: 'فقط اسلاید', en: 'Slides only', ar: 'شرائح فقط' }, value: 'slides_only' },
      ],
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'createdBy',
      type: 'relationship',
      relationTo: 'users',
      label: { fa: 'ایجادکننده اجرا', en: 'Created by', ar: 'أنشأ العملية' },
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'imageStatus',
      type: 'select',
      label: { fa: 'وضعیت تولید تصویر', en: 'Image generation status', ar: 'حالة إنشاء الصورة' },
      options: [
        { label: { fa: 'تولید نشده', en: 'Not requested', ar: 'لم يُطلب' }, value: 'not_requested' },
        { label: { fa: 'تولید شد', en: 'Generated', ar: 'تم الإنشاء' }, value: 'generated' },
        { label: { fa: 'کلید API تنظیم نشده', en: 'Missing API configuration', ar: 'إعداد API مفقود' }, value: 'missing_configuration' },
        { label: { fa: 'خطا در تولید', en: 'Generation failed', ar: 'فشل الإنشاء' }, value: 'failed' },
      ],
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'presentationRecords',
      type: 'relationship',
      relationTo: 'presentations',
      hasMany: true,
      label: { fa: 'ارائه‌های عمومی ساخته‌شده', en: 'Public presentation records', ar: 'سجلات العروض العامة' },
      admin: { readOnly: true, position: 'sidebar' },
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
    jalaliDateField({
      name: 'generatedAt',
      type: 'date',
      label: { fa: 'زمان تولید', en: 'Generated at', ar: 'وقت الإنشاء' },
      admin: { readOnly: true, position: 'sidebar' },
    }),
    {
      name: 'approvedBy',
      type: 'relationship',
      relationTo: 'users',
      label: { fa: 'تأییدکننده', en: 'Approved by', ar: 'تمت الموافقة بواسطة' },
      admin: { readOnly: true, position: 'sidebar' },
    },
    jalaliDateField({
      name: 'approvedAt',
      type: 'date',
      label: { fa: 'زمان تأیید', en: 'Approved at', ar: 'وقت الموافقة' },
      admin: { readOnly: true, position: 'sidebar' },
    }),
    jalaliDateField({
      name: 'publishedAt',
      type: 'date',
      label: { fa: 'زمان انتشار', en: 'Published at', ar: 'وقت النشر' },
      admin: { readOnly: true, position: 'sidebar' },
    }),
  ],
  hooks: {
    afterChange: [retryFailedRun, publishApprovedContent],
  },
  timestamps: true,
}

