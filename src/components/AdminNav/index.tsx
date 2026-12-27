'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Logout, useNav } from '@payloadcms/ui'
import { NavHamburger, NavWrapper } from '@payloadcms/next/client'
import {
  BarChart3,
  Bot,
  Handshake,
  LayoutDashboard,
  MessageSquareText,
  PhoneCall,
  Settings2,
  Sparkles,
  Video,
} from 'lucide-react'

import AdminLanguageSwitcher from '@/components/AdminLanguageSwitcher'

import './index.scss'

const links = [
  { href: '/admin', label: 'خانه', icon: LayoutDashboard, exact: true },
  { href: '/admin/content-studio', label: 'استودیو محتوا', icon: Sparkles },
  { href: '/admin/ai-queue', label: 'صف هوش مصنوعی', icon: Bot },
  { href: '/admin/video-studio', label: 'استودیوی ویدیو', icon: Video },
  { href: '/admin/video-settings', label: 'تنظیمات ویدیو', icon: Settings2 },
  { href: '/admin/marketing-tools', label: 'ابزارهای بازاریابی', icon: BarChart3 },
  { href: '/admin/chat-settings', label: 'مدیریت چت', icon: MessageSquareText },
  { href: '/admin/telefonchi', label: 'تلفنچی', icon: PhoneCall },
  { href: '/admin/didar', label: 'دیدار CRM', icon: Handshake },
]

export function AdminNav() {
  const pathname = usePathname() || ''
  const adminRoot = pathname.startsWith('/admin') ? '/admin' : ''
  const { hydrated, navOpen, setNavOpen } = useNav()

  // Open the simplified menu automatically on the first desktop visit so the
  // owner sees the main sections straight away. If they close it, we respect
  // that on later visits.
  useEffect(() => {
    if (!hydrated || navOpen) return
    try {
      const seen = window.localStorage.getItem('tbm-admin-nav-seen')
      if (!seen && window.innerWidth >= 1024) {
        window.localStorage.setItem('tbm-admin-nav-seen', '1')
        setNavOpen(true)
      }
    } catch {
      // Ignore storage/state failures.
    }
  }, [hydrated, navOpen, setNavOpen])

  return (
    <NavWrapper baseClass="nav">
      <nav className="nav__wrap tbm-simple-nav" aria-label="منوی مدیریت">
        <div className="tbm-simple-nav__brand">
          <span className="tbm-simple-nav__logo">TBM</span>
          <div>
            <strong>پنل مدیریت</strong>
            <small>گروه صنعتی TBM</small>
          </div>
        </div>

        <ul className="tbm-simple-nav__list">
          {links.map((item) => {
            const Icon = item.icon
            const href = adminRoot + item.href.replace(/^\/admin/, '') || '/admin'
            const active = item.exact
              ? pathname === '/admin' || pathname === '/admin/'
              : pathname.startsWith(href)
            return (
              <li key={item.href}>
                <Link
                  href={href}
                  className={active ? 'tbm-simple-nav__link is-active' : 'tbm-simple-nav__link'}
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                </Link>
              </li>
            )
          })}
        </ul>

        <div className="tbm-simple-nav__footer">
          <a href="/" target="_blank" rel="noreferrer" className="tbm-simple-nav__site">
            مشاهده سایت ↗
          </a>
          <AdminLanguageSwitcher />
          <div className="nav__controls">
            <Logout />
          </div>
        </div>
      </nav>

      <div className="nav__header">
        <div className="nav__header-content">
          <NavHamburger baseClass="nav" />
        </div>
      </div>
    </NavWrapper>
  )
}

export default AdminNav
