'use client'

import { useCallback, useEffect, useState } from 'react'
import { Loader2, PhoneCall, PhoneIncoming, PhoneMissed, PhoneOutgoing, RefreshCw } from 'lucide-react'

type CallLead = { id?: string | number; name?: string | null; phone?: string | null; status?: string | null }

type CallRow = {
  id: string | number
  callId?: string | null
  direction?: string | null
  status?: string | null
  sourceNumber?: string | null
  destNumber?: string | null
  extension?: string | null
  talkSeconds?: number | null
  waitSeconds?: number | null
  startedAt?: string | null
  createdAt?: string | null
  note?: string | null
  lead?: CallLead | string | number | null
}

const label = (value?: string | null) => (value ? String(value) : '—')

const formatDate = (value?: string | null) => {
  if (!value) return '—'
  try {
    return new Date(value).toLocaleString('fa-IR', { dateStyle: 'medium', timeStyle: 'short' })
  } catch {
    return value
  }
}

const formatDuration = (seconds?: number | null) => {
  const value = Number(seconds || 0)
  if (!value) return '—'
  const minutes = Math.floor(value / 60)
  const rest = value % 60
  return minutes ? `${minutes} دقیقه و ${rest} ثانیه` : `${rest} ثانیه`
}

const directionLabel: Record<string, string> = {
  incoming: 'ورودی',
  outgoing: 'خروجی',
  local: 'داخلی',
}

const statusLabel = (status?: string | null) => {
  if (!status) return 'نامشخص'
  const key = status.toLowerCase()
  const map: Record<string, string> = {
    answered: 'پاسخ داده شد',
    answer: 'پاسخ داده شد',
    completed: 'پاسخ داده شد',
    success: 'موفق',
    connected: 'برقرار شد',
    missed: 'بی‌پاسخ',
    no_answer: 'بی‌پاسخ',
    noanswer: 'بی‌پاسخ',
    unanswered: 'بی‌پاسخ',
    busy: 'مشغول',
    failed: 'ناموفق',
    canceled: 'لغو شده',
    cancelled: 'لغو شده',
    rejected: 'رد شده',
    queued: 'در انتظار',
    ringing: 'در حال زنگ',
  }
  return map[key] || status
}

type Category = 'followup' | 'answered' | 'other'

const categorize = (call: CallRow): Category => {
  const status = (call.status || '').toLowerCase()
  const talk = Number(call.talkSeconds || 0)
  if (['missed', 'no_answer', 'noanswer', 'unanswered', 'busy', 'failed', 'canceled', 'cancelled', 'rejected'].some((item) => status.includes(item))) {
    return 'followup'
  }
  if (talk > 0 || ['answered', 'answer', 'completed', 'success', 'connected'].some((item) => status.includes(item))) {
    return 'answered'
  }
  if (status) return 'followup'
  return 'other'
}

export default function AdminTelefonchi() {
  const [calls, setCalls] = useState<CallRow[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [syncing, setSyncing] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/phone-calls?limit=200&depth=1&sort=-createdAt', {
        credentials: 'same-origin',
        cache: 'no-store',
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json?.errors?.[0]?.message || 'دریافت تماس‌ها ممکن نشد.')
      setCalls(Array.isArray(json.docs) ? json.docs : [])
      setTotal(Number(json.totalDocs || 0))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'دریافت تماس‌ها ممکن نشد.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const sync = async () => {
    setSyncing(true)
    setError('')
    setNotice('')
    try {
      const res = await fetch('/api/telefonchi/sync', { method: 'POST', credentials: 'same-origin' })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json?.error || 'همگام‌سازی با تلفنچی انجام نشد.')
      setNotice(`همگام‌سازی انجام شد: ${json.created || 0} تماس جدید، ${json.updated || 0} به‌روزرسانی، ${json.failed || 0} ناموفق.`)
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'همگام‌سازی با تلفنچی انجام نشد.')
    } finally {
      setSyncing(false)
    }
  }

  const followup = calls.filter((call) => categorize(call) === 'followup')
  const answered = calls.filter((call) => categorize(call) === 'answered')
  const other = calls.filter((call) => categorize(call) === 'other')
  const incoming = calls.filter((call) => call.direction === 'incoming').length
  const outgoing = calls.filter((call) => call.direction === 'outgoing').length
  const linked = calls.filter((call) => call.lead && typeof call.lead === 'object').length

  const renderTable = (rows: CallRow[]) => (
    <div className="tbm-tool__tableWrap">
      <table className="tbm-tool__table">
        <thead>
          <tr>
            <th>زمان</th>
            <th>تماس‌گیرنده</th>
            <th>مقصد / داخلی</th>
            <th>جهت</th>
            <th>وضعیت</th>
            <th>مدت مکالمه</th>
            <th>سرنخ مرتبط</th>
            <th>یادداشت</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((call) => {
            const lead = call.lead && typeof call.lead === 'object' ? call.lead : null
            const dir = call.direction || ''
            const Icon = dir === 'incoming' ? PhoneIncoming : dir === 'outgoing' ? PhoneOutgoing : PhoneCall
            return (
              <tr key={String(call.id)}>
                <td>{formatDate(call.startedAt || call.createdAt)}</td>
                <td dir="ltr">{label(call.sourceNumber)}</td>
                <td dir="ltr">
                  {label(call.destNumber)}
                  {call.extension ? ` / ${call.extension}` : ''}
                </td>
                <td><Icon size={13} /> {directionLabel[dir] || label(dir)}</td>
                <td>
                  <span className={categorize(call) === 'answered' ? 'tbm-tool__badge is-ok' : 'tbm-tool__badge is-warn'}>
                    {statusLabel(call.status)}
                  </span>
                </td>
                <td>{formatDuration(call.talkSeconds)}</td>
                <td>
                  {lead ? (
                    <>
                      <b>{lead.name || 'بدون نام'}</b>
                      <br />
                      <span dir="ltr">{lead.phone || ''}</span>
                    </>
                  ) : (
                    '—'
                  )}
                </td>
                <td>{label(call.note)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )

  return (
    <main className="tbm-tool" dir="rtl">
      <header className="tbm-tool__hero">
        <p className="tbm-admin-dashboard__eyebrow">TBM GROUP / TELEFONCHI</p>
        <h1>تماس‌های تلفنچی</h1>
        <p>همهٔ تماس‌های ثبت‌شده از تلفنچی، دسته‌بندی‌شده تا تماس‌های بی‌پاسخ و نیازمند پیگیری از دست نروند.</p>
      </header>

      <div className="tbm-tool__row" style={{ marginBottom: 16 }}>
        <button type="button" className="tbm-tool__btn is-primary" disabled={syncing} onClick={() => void sync()}>
          {syncing ? <Loader2 size={14} /> : <RefreshCw size={14} />}
          {syncing ? 'در حال همگام‌سازی…' : 'دریافت تماس‌های جدید از تلفنچی'}
        </button>
        <button type="button" className="tbm-tool__btn" onClick={() => void load()} disabled={loading}>
          به‌روزرسانی فهرست
        </button>
      </div>

      {error ? <p className="tbm-tool__alert is-error" role="alert">{error}</p> : null}
      {notice ? <p className="tbm-tool__alert is-ok">{notice}</p> : null}

      <div className="tbm-tool__stats">
        <div className="tbm-tool__stat"><span>کل تماس‌ها</span><strong>{total}</strong></div>
        <div className="tbm-tool__stat"><span>ورودی</span><strong>{incoming}</strong></div>
        <div className="tbm-tool__stat"><span>خروجی</span><strong>{outgoing}</strong></div>
        <div className="tbm-tool__stat"><span>پاسخ داده‌شده</span><strong>{answered.length}</strong></div>
        <div className="tbm-tool__stat"><span>نیازمند پیگیری</span><strong>{followup.length}</strong></div>
        <div className="tbm-tool__stat"><span>متصل به سرنخ</span><strong>{linked}</strong></div>
      </div>

      <section className="tbm-tool__panel">
        <h2><PhoneMissed size={16} /> نیازمند پیگیری ({followup.length})</h2>
        <p className="tbm-tool__muted">تماس‌های بی‌پاسخ، مشغول یا ناموفق که بهتر است پشتیبانی با آن‌ها تماس بگیرد.</p>
        {loading ? <p className="tbm-tool__muted">در حال دریافت…</p> : null}
        {!loading && !followup.length ? <p className="tbm-tool__muted">تماس نیازمند پیگیری وجود ندارد.</p> : null}
        {!loading && followup.length ? renderTable(followup) : null}
      </section>

      <section className="tbm-tool__panel">
        <h2><PhoneIncoming size={16} /> تماس‌های پاسخ داده‌شده ({answered.length})</h2>
        {!loading && !answered.length ? <p className="tbm-tool__muted">تماسی پاسخ داده نشده است.</p> : null}
        {!loading && answered.length ? renderTable(answered) : null}
      </section>

      {other.length ? (
        <section className="tbm-tool__panel">
          <h2><PhoneCall size={16} /> سایر تماس‌ها ({other.length})</h2>
          {renderTable(other)}
        </section>
      ) : null}
    </main>
  )
}
