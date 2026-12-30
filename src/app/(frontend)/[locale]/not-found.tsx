import type { Metadata } from 'next'
import { NotFoundContent } from './NotFoundContent'

export const metadata: Metadata = {
  title: { absolute: 'صفحه پیدا نشد | TBM Group' },
  robots: {
    index: false,
    follow: true,
    googleBot: { index: false, follow: true },
  },
}

export default function NotFound() {
  return <NotFoundContent />
}
