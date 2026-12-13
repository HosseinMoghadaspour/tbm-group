'use client'

import { useEffect, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { useTranslation } from '@payloadcms/ui'

type Locale = 'fa' | 'en' | 'ar'

const copy = {
  fa: {
    sync: 'همگام‌سازی تماس‌ها',
    syncing: 'در حال همگام‌سازی…',
    done: 'تماس‌ها همگام شدند.',
    configured: 'تلفنچی تنظیم نشده است.',
    error: 'همگام‌سازی انجام نشد.',
  },
  en: {
    sync: 'Sync calls',
    syncing: 'Syncing…',
    done: 'Calls synced.',
    configured: 'Telefonchi is not configured.',
    error: 'Sync failed.',
  },
  ar: {
    sync: 'مزامنة المكالمات',
    syncing: 'جارٍ المزامنة…',
    done: 'تمت مزامنة المكالمات.',
    configured: 'تلفنچي غير مهيأ.',
    error: 'تعذرت المزامنة.',
  },
} as const

export function TelefonchiSyncButton() {
  const { i18n } = useTranslation()
  const locale = ((i18n.language || 'fa').split('-')[0] || 'fa') as Locale
  const t = copy[locale] ?? copy.fa
  const [configured, setConfigured] = useState<boolean | null>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    void fetch('/api/marketing/config', { credentials: 'same-origin', cache: 'no-store' })
      .then(async (response) => (response.ok ? ((await response.json()) as { telefonchi?: boolean }) : null))
      .then((value) => setConfigured(Boolean(value?.telefonchi)))
      .catch(() => setConfigured(false))
  }, [])

  const sync = async () => {
    setBusy(true)
    setMessage(null)
    try {
      const response = await fetch('/api/telefonchi/sync', {
        method: 'POST',
        credentials: 'same-origin',
      })
      const result = (await response.json().catch(() => ({}))) as { error?: string; created?: number; updated?: number }
      if (!response.ok) throw new Error(result.error || t.error)
      setMessage(`${t.done} (${(result.created || 0) + (result.updated || 0)})`)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : t.error)
    } finally {
      setBusy(false)
    }
  }

  if (configured === false) {
    return <p className="tbm-sync-calls is-muted">{t.configured}</p>
  }

  return (
    <div className="tbm-sync-calls">
      <button type="button" disabled={busy || !configured} onClick={() => void sync()}>
        <RefreshCw size={13} />
        {busy ? t.syncing : t.sync}
      </button>
      {message ? <small>{message}</small> : null}
    </div>
  )
}
