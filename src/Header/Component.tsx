import { getLocale } from 'next-intl/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import type { Locale } from '@/i18n/routing'
import { HeaderClient } from './Component.client'

type RecordValue = Record<string, unknown>

const asRecord = (value: unknown): RecordValue =>
  value && typeof value === 'object' ? (value as RecordValue) : {}

const toPath = (value: unknown): string => {
  if (typeof value !== 'string' || !value) return '/'
  const absolute = value.startsWith('/') ? value : '/' + value
  const withoutLocale = absolute.replace(/^\/(fa|en|ar)(?=\/|$)/, '')
  return withoutLocale || '/'
}

export async function Header() {
  const locale = (await getLocale()) as Locale
  let navigation: { id: string; label: string; href: string }[] = []

  try {
    const payload = await getPayload({ config })
    const cms = payload as unknown as {
      findGlobal: (args: Record<string, unknown>) => Promise<RecordValue>
    }
    const header = await cms.findGlobal({
      slug: 'header',
      depth: 1,
      locale,
      overrideAccess: false,
    })
    const items = Array.isArray(header.navItems) ? header.navItems : []
    navigation = items
      .map((item, index) => {
        const link = asRecord(asRecord(item).link)
        const reference = asRecord(link.reference)
        const url = link.url || reference.slug || '/'
        return {
          id: String(asRecord(item).id || 'nav-' + index),
          label: typeof link.label === 'string' ? link.label : '',
          href: toPath(url),
        }
      })
      .filter((item) => item.label)
  } catch {
    // Keep a safe static navigation while CMS is not seeded or unavailable.
  }

  return <HeaderClient navigation={navigation} />
}
