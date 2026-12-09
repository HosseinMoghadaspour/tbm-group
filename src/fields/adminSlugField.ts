import { slugField } from 'payload'
import type { Field, RowField } from 'payload'

type AdminSlugFieldOptions = {
  descriptionFa?: string
  descriptionEn?: string
  descriptionAr?: string
  labelFa?: string
  labelEn?: string
  labelAr?: string
  position?: 'sidebar'
  useAsSlug?: string
}

const defaultLabels = {
  fa: 'نشانی صفحه (slug)',
  en: 'Page URL slug',
  ar: 'معرف الصفحة (slug)',
}

const defaultDescriptions = {
  fa: 'بخشی از آدرس صفحه در سایت؛ فقط حروف انگلیسی، عدد و خط تیره. تغییر آن آدرس صفحه را عوض می‌کند.',
  en: 'Part of the page URL. Use English letters, numbers and hyphens. Changing it changes the live URL.',
  ar: 'جزء من رابط الصفحة؛ استخدم الأحرف الإنجليزية والأرقام والشرطات. تغييره يغيّر رابط الصفحة.',
}

/**
 * Payload's slug field with Persian-first labels and a short helper text so the
 * admin panel stays understandable for non-technical editors.
 */
export const adminSlugField = (options: AdminSlugFieldOptions = {}): Field => {
  const labels = {
    fa: options.labelFa ?? defaultLabels.fa,
    en: options.labelEn ?? defaultLabels.en,
    ar: options.labelAr ?? defaultLabels.ar,
  }
  const descriptions = {
    fa: options.descriptionFa ?? defaultDescriptions.fa,
    en: options.descriptionEn ?? defaultDescriptions.en,
    ar: options.descriptionAr ?? defaultDescriptions.ar,
  }

  return slugField({
    position: options.position ?? 'sidebar',
    ...(options.useAsSlug ? { useAsSlug: options.useAsSlug } : {}),
    overrides: (field: RowField) => {
      field.fields = field.fields.map((inner, index) => {
        if (index === 0 && inner.type === 'checkbox') {
          return {
            ...inner,
            label: {
              fa: 'ساخت خودکار نشانی از عنوان',
              en: 'Auto-generate slug from the title',
              ar: 'إنشاء المعرف تلقائياً من العنوان',
            },
            admin: {
              ...inner.admin,
              description: {
                fa: 'با فعال بودن این گزینه، نشانی صفحه از روی عنوان ساخته و هنگام ذخیره به‌روز می‌شود.',
                en: 'When enabled, the slug is generated from the title and kept up to date on save.',
                ar: 'عند التفعيل يُنشأ المعرف من العنوان ويُحدّث عند الحفظ.',
              },
            },
          }
        }
        if (index !== 1 || inner.type !== 'text') return inner
        return {
          ...inner,
          label: labels,
          admin: {
            ...inner.admin,
            description: descriptions,
          },
        }
      })
      return field
    },
  })
}
