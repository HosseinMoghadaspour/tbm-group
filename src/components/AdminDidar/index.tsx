'use client'

import { useCallback, useEffect, useState } from 'react'
import { CheckCircle2, Handshake, Loader2, RefreshCw, Send, Users } from 'lucide-react'

type LeadRow = {
  id: string | number
  name?: string | null
  phone?: string | null
  email?: string | null
  company?: string | null
  city?: string | null
  message?: string | null
  requestType?: string | null
  leadScore?: string | null
  status?: string | null
  sourcePath?: string | null
  recommendedProduct?: string | null
  didarSyncStatus?: string | null
  didarContactId?: string | null
  didarDealId?: string | null
  didarSyncedAt?: string | null
  didarLastAction?: string | null
  didarLastError?: string | null
  createdAt?: string | null
}

const formatDate = (value?: string | null) => {
  if (!value) return '—'
  try {
    return new Date(value).toLocaleString('fa-IR', { dateStyle: 'medium', timeStyle: 'short' })
  } catch {
    return value
  }
}

const requestTypes: Record<string, string> = {
  price_quote: 'استعلام قیمت',
  technical_consultation: 'مشاوره فنی',
  after_sales: 'خدمات پس از فروش',
  complaint: 'شکایت',
  dealership: 'نمایندگی',
  other: 'سایر',
  product_selection: 'انتخاب محصول',
  unknown: 'نامشخص',
  callback: 'درخواست تماس',
}

const salesStages: Record<string, string> = {
  new: 'جدید',
  contacted: 'تماس گرفته شده',
  qualified: 'نیاز تایید شده',
  quoted: 'قیمت ارسال شده',
  negotiation: 'در حال مذاکره',
  won: 'موفق',
  lost: 'از دست رفته',
  nurture: 'پیگیری آینده',
  disqualified: 'نامرتبط',
  closed: 'بسته شده',
}

const syncStatus: Record<string, string> = {
  synced: 'همگام شد',
  partial: 'همگام با هشدار',
  failed: 'ناموفق',
  not_synced: 'هنوز ارسال نشده',
}

const scoreLabels: Record<string, string> = {
  HOT: 'فوری',
  WARM: 'گرم',
  TECHNICAL: 'فنی',
  INFORMATION: 'اطلاعاتی',
}

const syncClass = (status?: string | null) => {
  if (status === 'synced') return 'tbm-tool__badge is-ok'
  if (status === 'failed') return 'tbm-tool__badge is-danger'
  return 'tbm-tool__badge is-warn'
}

type StageGroup = { key: string; title: string; stages: string[] }

const groups: StageGroup[] = [
  { key: 'new', title: 'سرنخ‌های جدید', stages: ['new'] },
  { key: 'active', title: 'در حال پیگیری', stages: ['contacted', 'qualified', 'quoted', 'negotiation'] },
  { key: 'won', title: 'موفق (خرید کرده)', stages: ['won'] },
  { key: 'lost', title: 'از دست رفته یا بسته', stages: ['lost', 'disqualified', 'closed'] },
  { key: 'nurture', title: 'پیگیری آینده', stages: ['nurture'] },
]

export default function AdminDidar() {
  const [leads, setLeads] = useState<LeadRow[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busyId, setBusyId] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/leads?limit=200&depth=0&sort=-createdAt', {
        credentials: 'same-origin',
        cache: 'no-store',
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json?.errors?.[0]?.message || 'دریافت سرنخ‌ها ممکن نشد.')
      setLeads(Array.isArray(json.docs) ? json.docs : [])
      setTotal(Number(json.totalDocs || 0))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'دریافت سرنخ‌ها ممکن نشد.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const pushToDidar = async (lead: LeadRow) => {
    setBusyId(String(lead.id))
    setError('')
    setNotice('')
    try {
      const res = await fetch('/api/didar/sync', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leadId: lead.id }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json?.error || 'ارسال به دیدار انجام نشد.')
      setNotice(`سرنخ «${lead.name || lead.phone || ''}» با موفقیت به دیدار ارسال شد.`)
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ارسال به دیدار انجام نشد.')
      await load()
    } finally {
      setBusyId('')
    }
  }

  const syncedCount = leads.filter((lead) => lead.didarSyncStatus === 'synced').length
  const partialCount = leads.filter((lead) => lead.didarSyncStatus === 'partial').length
  const failedCount = leads.filter((lead) => lead.didarSyncStatus === 'failed').length
  const notSyncedCount = leads.filter(
    (lead) => !lead.didarSyncStatus || lead.didarSyncStatus === 'not_synced',
  ).length

  const renderTable = (rows: LeadRow[]) => (
    <div className="tbm-tool__tableWrap">
      <table className="tbm-tool__table">
        <thead>
          <tr>
            <th>مشتری</th>
            <th>تماس</th>
            <th>درخواست</th>
            <th>امتیاز</th>
            <th>مرحله فروش</th>
            <th>وضعیت دیدار</th>
            <th>آخرین اقدام</th>
            <th>ارسال به دیدار</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((lead) => (
            <tr key={String(lead.id)}>
              <td>
                <b>{lead.name || 'بدون نام'}</b>
                {lead.company || lead.city ? (
                  <>
                    <br />
                    <span className="tbm-tool__muted">{[lead.company, lead.city].filter(Boolean).join(' · ')}</span>
                  </>
                ) : null}
                <br />
                <span className="tbm-tool__muted">{formatDate(lead.createdAt)}</span>
              </td>
              <td dir="ltr">{lead.phone || lead.email || '—'}</td>
              <td>
                {requestTypes[lead.requestType || ''] || lead.requestType || '—'}
                {lead.recommendedProduct ? (
                  <>
                    <br />
                    <span className="tbm-tool__muted">{lead.recommendedProduct}</span>
                  </>
                ) : null}
              </td>
              <td>{scoreLabels[lead.leadScore || ''] || lead.leadScore || '—'}</td>
              <td>{salesStages[lead.status || ''] || lead.status || '—'}</td>
              <td>
                <span className={syncClass(lead.didarSyncStatus)}>
                  {syncStatus[lead.didarSyncStatus || ''] || syncStatus.not_synced}
                </span>
                {lead.didarContactId || lead.didarDealId ? (
                  <>
                    <br />
                    <span className="tbm-tool__muted" dir="ltr">
                      {lead.didarContactId ? `مخاطب: ${lead.didarContactId}` : ''}
                      {lead.didarDealId ? ` · معامله: ${lead.didarDealId}` : ''}
                    </span>
                  </>
                ) : null}
              </td>
              <td>
                {lead.didarLastAction ? <div>{lead.didarLastAction}</div> : null}
                {lead.didarSyncedAt ? <span className="tbm-tool__muted">{formatDate(lead.didarSyncedAt)}</span> : null}
                {lead.didarLastError ? <div className="tbm-tool__muted">{lead.didarLastError}</div> : null}
                {!lead.didarLastAction && !lead.didarSyncedAt && !lead.didarLastError ? '—' : null}
              </td>
              <td>
                <button
                  type="button"
                  className="tbm-tool__btn"
                  disabled={busyId === String(lead.id)}
                  onClick={() => void pushToDidar(lead)}
                >
                  {busyId === String(lead.id) ? <Loader2 size={13} /> : <Send size={13} />}
                  {busyId === String(lead.id) ? 'در حال ارسال…' : lead.didarSyncStatus === 'synced' ? 'به‌روزرسانی' : 'ارسال به دیدار'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )

  const ungrouped = leads.filter((lead) => !groups.some((group) => group.stages.includes(lead.status || '')))

  return (
    <main className="tbm-tool" dir="rtl">
      <header className="tbm-tool__hero">
        <p className="tbm-admin-dashboard__eyebrow">TBM GROUP / DIDAR CRM</p>
        <h1>مشتریان دیدار (CRM)</h1>
        <p>سرنخ‌های سایت به‌صورت مرتب بر اساس مرحله فروش و وضعیت ارسال به CRM دیدار؛ هر سرنخ را می‌توانید دستی هم به دیدار بفرستید.</p>
      </header>

      <div className="tbm-tool__row" style={{ marginBottom: 16 }}>
        <button type="button" className="tbm-tool__btn is-primary" onClick={() => void load()} disabled={loading}>
          {loading ? <Loader2 size={14} /> : <RefreshCw size={14} />}
          به‌روزرسانی فهرست
        </button>
      </div>

      {error ? <p className="tbm-tool__alert is-error" role="alert">{error}</p> : null}
      {notice ? <p className="tbm-tool__alert is-ok">{notice}</p> : null}

      <div className="tbm-tool__stats">
        <div className="tbm-tool__stat"><span>کل سرنخ‌ها</span><strong>{total}</strong></div>
        <div className="tbm-tool__stat"><span>همگام‌شده با دیدار</span><strong>{syncedCount}</strong></div>
        <div className="tbm-tool__stat"><span>همگام با هشدار</span><strong>{partialCount}</strong></div>
        <div className="tbm-tool__stat"><span>ناموفق</span><strong>{failedCount}</strong></div>
        <div className="tbm-tool__stat"><span>هنوز ارسال نشده</span><strong>{notSyncedCount}</strong></div>
      </div>

      {loading ? (
        <section className="tbm-tool__panel">
          <p className="tbm-tool__muted">در حال دریافت سرنخ‌ها…</p>
        </section>
      ) : null}

      {!loading && !leads.length ? (
        <section className="tbm-tool__panel">
          <h2><Users size={16} /> هنوز سرنخی ثبت نشده است</h2>
          <p className="tbm-tool__muted">درخواست‌های مشتری از فرم‌ها و چت سایت به‌صورت خودکار اینجا نمایش داده می‌شوند.</p>
        </section>
      ) : null}

      {!loading &&
        groups.map((group) => {
          const rows = leads.filter((lead) => group.stages.includes(lead.status || ''))
          if (!rows.length) return null
          return (
            <section className="tbm-tool__panel" key={group.key}>
              <h2>
                {group.key === 'won' ? <CheckCircle2 size={16} /> : <Handshake size={16} />}
                {group.title} ({rows.length})
              </h2>
              {renderTable(rows)}
            </section>
          )
        })}

      {!loading && ungrouped.length ? (
        <section className="tbm-tool__panel">
          <h2><Users size={16} /> سایر سرنخ‌ها ({ungrouped.length})</h2>
          {renderTable(ungrouped)}
        </section>
      ) : null}
    </main>
  )
}
