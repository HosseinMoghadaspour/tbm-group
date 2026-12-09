import { formBuilderPlugin } from '@payloadcms/plugin-form-builder'
import { nestedDocsPlugin } from '@payloadcms/plugin-nested-docs'
import { redirectsPlugin } from '@payloadcms/plugin-redirects'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { searchPlugin } from '@payloadcms/plugin-search'
import { Plugin } from 'payload'
import { revalidateRedirects } from '@/hooks/revalidateRedirects'
import { GenerateTitle, GenerateURL } from '@payloadcms/plugin-seo/types'
import { FixedToolbarFeature, HeadingFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { searchFields } from '@/search/fieldOverrides'
import { beforeSyncWithSearch } from '@/search/beforeSync'

import { Page, Post } from '@/payload-types'
import { salesGroup, settingsGroup, websiteGroup } from '@/collections/adminGroups'
import { getServerSideURL } from '@/utilities/getURL'

const generateTitle: GenerateTitle<Post | Page> = ({ doc }) => {
  return doc?.title ? `${doc.title} | TBM Group` : 'گروه صنعتی TBM | تجهیزات الکترونیک قدرت'
}

const generateURL: GenerateURL<Post | Page> = ({ doc }) => {
  const url = getServerSideURL()
  if (!doc?.slug) return url + '/fa'
  const isPost = Boolean(doc && 'content' in doc)
  return isPost ? `${url}/fa/posts/${doc.slug}` : doc.slug === 'home' ? `${url}/fa` : `${url}/fa/${doc.slug}`
}

export const plugins: Plugin[] = [
  redirectsPlugin({
    collections: ['pages', 'posts'],
    overrides: {
      labels: {
        singular: { fa: 'ریدایرکت', en: 'Redirect', ar: 'إعادة توجيه' },
        plural: { fa: 'ریدایرکت‌ها', en: 'Redirects', ar: 'إعادات التوجيه' },
      },
      admin: {
        group: settingsGroup,
        description: {
          fa: 'ریدایرکت‌های قدیمی به آدرس‌های جدید. برای تغییر مسیر صفحات حذف‌شده استفاده کنید.',
          en: 'Old URLs redirected to new ones. Use this when pages are removed or renamed.',
          ar: 'روابط قديمة تُعاد توجيهها إلى روابط جديدة. استخدمها عند حذف الصفحات أو إعادة تسميتها.',
        },
      },
      // @ts-expect-error - This is a valid override, mapped fields don't resolve to the same type
      fields: ({ defaultFields }) => {
        return defaultFields.map((field) => {
          if ('name' in field && field.name === 'from') {
            return {
              ...field,
              label: { fa: 'از آدرس', en: 'From URL', ar: 'من الرابط' },
              admin: {
                description: {
                  fa: 'آدرس قدیمی که باید به آدرس جدید منتقل شود. پس از تغییر، سایت را دوباره بسازید.',
                  en: 'The old URL that should redirect. Rebuild the website after changing this field.',
                  ar: 'الرابط القديم المراد تحويله. أعد بناء الموقع بعد تغيير هذا الحقل.',
                },
              },
            }
          }
          if ('name' in field && field.name === 'to' && field.type === 'group') {
            return {
              ...field,
              label: { fa: 'مقصد ریدایرکت', en: 'Redirect destination', ar: 'هدف إعادة التوجيه' },
              fields: field.fields.map((inner) => {
                if (inner.type === 'radio' && inner.name === 'type') {
                  return {
                    ...inner,
                    label: { fa: 'نوع مقصد', en: 'Destination type', ar: 'نوع الهدف' },
                    options: [
                      { label: { fa: 'صفحه یا مقاله داخلی', en: 'Internal page or article', ar: 'صفحة أو مقال داخلي' }, value: 'reference' },
                      { label: { fa: 'آدرس دلخواه', en: 'Custom URL', ar: 'رابط مخصص' }, value: 'custom' },
                    ],
                  }
                }
                if (inner.type === 'relationship' && inner.name === 'reference') {
                  return {
                    ...inner,
                    label: { fa: 'صفحه یا مقاله مقصد', en: 'Document to redirect to', ar: 'المستند المراد التحويل إليه' },
                  }
                }
                if (inner.type === 'text' && inner.name === 'url') {
                  return {
                    ...inner,
                    label: { fa: 'آدرس مقصد', en: 'Destination URL', ar: 'رابط الهدف' },
                  }
                }
                return inner
              }),
            }
          }
          return field
        })
      },
      hooks: {
        afterChange: [revalidateRedirects],
      },
    },
  }),
  nestedDocsPlugin({
    collections: ['categories'],
    generateURL: (docs) => docs.reduce((url, doc) => `${url}/${doc.slug}`, ''),
  }),
  seoPlugin({
    generateTitle,
    generateURL,
  }),
  formBuilderPlugin({
    fields: {
      payment: false,
    },
    formOverrides: {
      labels: {
        singular: { fa: 'فرم سایت', en: 'Website form', ar: 'نموذج الموقع' },
        plural: { fa: 'فرم‌های سایت', en: 'Website forms', ar: 'نماذج الموقع' },
      },
      admin: {
        group: websiteGroup,
        description: {
          fa: 'فرم‌های قابل استفاده در صفحات سایت. هر فرم را یک‌بار بسازید و در چند صفحه استفاده کنید.',
          en: 'Reusable forms for website pages. Build a form once and use it on multiple pages.',
          ar: 'نماذج قابلة لإعادة الاستخدام في صفحات الموقع.',
        },
      },
      fields: ({ defaultFields }) => {
        return defaultFields.map((field) => {
          if ('name' in field && field.name === 'confirmationMessage') {
            return {
              ...field,
              editor: lexicalEditor({
                features: ({ rootFeatures }) => {
                  return [
                    ...rootFeatures,
                    FixedToolbarFeature(),
                    HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'] }),
                  ]
                },
              }),
            }
          }
          return field
        })
      },
    },
    formSubmissionOverrides: {
      labels: {
        singular: { fa: 'درخواست فرم', en: 'Form submission', ar: 'إرسال نموذج' },
        plural: { fa: 'درخواست‌های فرم', en: 'Form submissions', ar: 'إرسالات النماذج' },
      },
      admin: {
        group: salesGroup,
        description: {
          fa: 'درخواست‌های ثبت‌شده از فرم‌های سایت. برای پیگیری فروش، این موارد را به «سرنخ‌های فروش» منتقل یا با آن‌ها هماهنگ کنید.',
          en: 'Submissions from website forms. Follow them up from Sales leads.',
          ar: 'الطلبات المرسلة عبر نماذج الموقع. تابعها من العملاء المحتملين.',
        },
      },
    },
  }),
  searchPlugin({
    collections: ['posts'],
    beforeSync: beforeSyncWithSearch,
    searchOverrides: {
      admin: {
        hidden: true,
      },
      fields: ({ defaultFields }) => {
        return [...defaultFields, ...searchFields]
      },
    },
  }),
]
