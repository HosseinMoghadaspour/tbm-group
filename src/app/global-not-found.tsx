import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'صفحه پیدا نشد | TBM Group',
  robots: { index: false, follow: false },
}

/**
 * Global 404 for paths outside the localized route tree (for example old
 * WordPress URLs and missing .txt files). It must render its own document
 * because the app uses multiple root layouts.
 */
export default function GlobalNotFound() {
  return (
    <html lang="fa" dir="rtl">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#061729',
          color: '#eaf2f6',
          fontFamily: 'Tahoma, Arial, sans-serif',
          padding: '24px',
        }}
      >
        <main style={{ maxWidth: '560px', textAlign: 'center' }}>
          <p style={{ margin: '0 0 10px', color: '#c99d55', fontSize: '12px', fontWeight: 700, letterSpacing: '2px' }}>
            TBM GROUP / 404
          </p>
          <h1 style={{ margin: '0 0 12px', fontSize: '30px', lineHeight: 1.4 }}>این صفحه پیدا نشد</h1>
          <p style={{ margin: '0 0 24px', color: 'rgba(234,242,246,0.68)', fontSize: '14px', lineHeight: 2 }}>
            آدرس موردنظر وجود ندارد یا جابه‌جا شده است. از صفحهٔ اصلی یا دسته‌بندی محصولات ادامه دهید.
          </p>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link
              href="/fa"
              style={{
                padding: '10px 18px',
                borderRadius: '8px',
                background: 'linear-gradient(135deg,#f0d9aa,#c99d55)',
                color: '#061729',
                fontSize: '13px',
                fontWeight: 800,
                textDecoration: 'none',
              }}
            >
              صفحهٔ اصلی
            </Link>
            <Link
              href="/fa/products"
              style={{
                padding: '10px 18px',
                borderRadius: '8px',
                border: '1px solid rgba(201,157,85,0.45)',
                color: '#efd39d',
                fontSize: '13px',
                fontWeight: 800,
                textDecoration: 'none',
              }}
            >
              محصولات
            </Link>
          </div>
        </main>
      </body>
    </html>
  )
}
