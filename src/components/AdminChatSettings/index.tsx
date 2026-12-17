'use client'

import { useEffect, useState } from 'react'
import { Loader2, MessageSquareText, Save } from 'lucide-react'

export default function AdminChatSettings() {
  const [companyInfo, setCompanyInfo] = useState('')
  const [chatInstructions, setChatInstructions] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    void (async () => {
      try {
        const res = await fetch('/api/admin/chat-settings', { credentials: 'same-origin', cache: 'no-store' })
        const json = await res.json()
        if (!res.ok) throw new Error(json?.error || 'خطا در دریافت اطلاعات')
        setCompanyInfo(json.companyInfo || '')
        setChatInstructions(json.chatInstructions || '')
      } catch (err) {
        setError(err instanceof Error ? err.message : 'خطا در دریافت اطلاعات')
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  const save = async () => {
    setSaving(true)
    setError('')
    setNotice('')
    try {
      const res = await fetch('/api/admin/chat-settings', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ companyInfo, chatInstructions }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json?.error || 'ذخیره انجام نشد.')
      setNotice('اطلاعات ذخیره شد و از همین حالا در پاسخ‌های چت استفاده می‌شود.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ذخیره انجام نشد.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="tbm-tool" dir="rtl">
      <header className="tbm-tool__hero">
        <p className="tbm-admin-dashboard__eyebrow">TBM GROUP / CHAT</p>
        <h1>مدیریت چت</h1>
        <p>
          این اطلاعات را برای چت‌بات بنویسید تا هنگام گفتگو با مشتری، از آن‌ها برای معرفی شرکت و محصولات استفاده کند و
          مشتری را به تماس با پشتیبانی تشویق کند. متن‌ها را ساده و محاوره‌ای بنویسید.
        </p>
      </header>

      <section className="tbm-tool__panel">
        <h2><MessageSquareText size={16} /> اطلاعات و توضیحات شرکت</h2>
        <p className="tbm-tool__muted">
          هر چیزی که چت‌بات باید دربارهٔ شرکت، محصولات، خدمات، مزایا و افتخارات بداند اینجا بنویسید. مثال: سال شروع فعالیت،
          گروه‌های محصولی، خدمات نصب و پشتیبانی، گارانتی، شماره‌های تماس و آدرس.
        </p>
        <div className="tbm-tool__field" style={{ marginTop: 10 }}>
          <textarea
            rows={9}
            value={companyInfo}
            onChange={(event) => setCompanyInfo(event.target.value)}
            placeholder="مثال: گروه صنعتی TBM از سال ۱۳۸۶ ... محصولات ما شامل استابلایزر، UPS، دیزل ژنراتور، تابلو برق و ... است."
            disabled={loading}
          />
        </div>
      </section>

      <section className="tbm-tool__panel">
        <h2><MessageSquareText size={16} /> دستور صحبت با مشتری</h2>
        <p className="tbm-tool__muted">
          لحن و مسیر گفتگو را اینجا مشخص کنید. پیشنهاد: «کوتاه و ساده جواب بده، در دو سه پیام اول مشتری را به تماس با
          پشتیبانی تشویق کن و بگو پشتیبانی برای انتخاب محصول، قیمت و موجودی راهنمایی می‌کند.»
        </p>
        <div className="tbm-tool__field" style={{ marginTop: 10 }}>
          <textarea
            rows={7}
            value={chatInstructions}
            onChange={(event) => setChatInstructions(event.target.value)}
            placeholder="مثال: همیشه در انتهای پاسخ، شماره ۰۲۱ ۸۸۷۰ ۰۲۸۰ را بده و از مشتری بخواه برای مشاوره و خرید تماس بگیرد."
            disabled={loading}
          />
        </div>
      </section>

      {error ? <p className="tbm-tool__alert is-error" role="alert">{error}</p> : null}
      {notice ? <p className="tbm-tool__alert is-ok">{notice}</p> : null}

      <button type="button" className="tbm-tool__btn is-primary" onClick={() => void save()} disabled={loading || saving}>
        {saving ? <Loader2 size={14} /> : <Save size={14} />}
        {saving ? 'در حال ذخیره…' : 'ذخیره اطلاعات'}
      </button>
    </main>
  )
}
