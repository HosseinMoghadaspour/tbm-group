'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'

import { captureAttribution } from '@/lib/marketing/attribution'
import {
  CONSENT_EVENT,
  getMarketingSessionId,
  hasAnalyticsConsent,
  trackEvent,
  type MarketingEventName,
} from '@/lib/marketing/analytics'

type GtagWindow = Window & {
  dataLayer?: unknown[]
  gtag?: (...args: unknown[]) => void
}

let tagsInitialized = false

function initExternalTags() {
  if (tagsInitialized || typeof window === 'undefined') return
  tagsInitialized = true

  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID
  const gtmId = process.env.NEXT_PUBLIC_GTM_ID
  const target = window as GtagWindow

  target.dataLayer = target.dataLayer || []

  if (gtmId && !document.getElementById('tbm-gtm')) {
    const script = document.createElement('script')
    script.id = 'tbm-gtm'
    script.async = true
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`
    document.head.appendChild(script)
    target.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' })
  }

  if (gaId && !document.getElementById('tbm-ga')) {
    const script = document.createElement('script')
    script.id = 'tbm-ga'
    script.async = true
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`
    document.head.appendChild(script)

    target.gtag = (...args: unknown[]) => {
      target.dataLayer?.push(args)
    }
    target.gtag('js', new Date())
    target.gtag('config', gaId, { anonymize_ip: true, send_page_view: false })
  }

  target.dataLayer.push({ event: 'consent_update', analytics: true })
}

export function AnalyticsInitializer() {
  const pathname = usePathname()
  const lastPath = useRef<string>('')
  const startedForms = useRef(new WeakSet<Element>())

  useEffect(() => {
    captureAttribution()
    getMarketingSessionId()

    if (hasAnalyticsConsent()) initExternalTags()

    const onConsent = (event: Event) => {
      const detail = (event as CustomEvent<{ analytics?: boolean }>).detail
      if (detail?.analytics) {
        initExternalTags()
        trackEvent('page_view', { path: window.location.pathname })
      }
    }

    window.addEventListener(CONSENT_EVENT, onConsent)
    return () => window.removeEventListener(CONSENT_EVENT, onConsent)
  }, [])

  useEffect(() => {
    if (!pathname || lastPath.current === pathname) return
    lastPath.current = pathname

    if (!hasAnalyticsConsent()) return

    trackEvent('page_view', { path: pathname })

    const productMatch = pathname.match(/\/(?:fa|en|ar)\/products\/([^/]+)$/)
    if (productMatch && productMatch[1] !== 'products') {
      trackEvent('product_view', { slug: productMatch[1] })
    }

    if (pathname.includes('/search')) {
      try {
        const term = new URL(window.location.href).searchParams.get('q')
        if (term) trackEvent('search', { term: term.slice(0, 120) })
      } catch {
        // Ignore malformed URLs.
      }
    }
  }, [pathname])

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!hasAnalyticsConsent()) return
      const element = event.target instanceof Element ? event.target.closest('a, button, [data-track]') : null
      if (!element) return

      const trackName = element.getAttribute('data-track')
      const href = element.getAttribute('href') || ''
      let name: MarketingEventName | null = null
      const params: Record<string, unknown> = { text: (element.textContent || '').trim().slice(0, 80) }

      if (trackName) name = 'cta_click'
      else if (href.startsWith('tel:')) name = 'phone_click'
      else if (href.startsWith('mailto:')) name = 'email_click'
      else if (/wa\.me|whatsapp/i.test(href)) name = 'whatsapp_click'
      else if (element.hasAttribute('download') || /\.(pdf|pptx|ppt|xlsx|docx?)(\?|$)/i.test(href)) name = 'file_download'

      if (!name) return
      if (trackName) params.track = trackName
      if (href) params.href = href.slice(0, 300)
      trackEvent(name, params)
    }

    const onFocus = (event: FocusEvent) => {
      if (!hasAnalyticsConsent()) return
      const target = event.target
      if (!(target instanceof Element)) return
      const form = target.closest('form')
      if (!form || startedForms.current.has(form)) return
      startedForms.current.add(form)
      trackEvent('form_start', {
        form: form.getAttribute('id') || form.getAttribute('name') || 'contact-form',
      })
    }

    const onSubmit = (event: Event) => {
      if (!hasAnalyticsConsent()) return
      const form = event.target
      if (!(form instanceof HTMLFormElement)) return
      trackEvent('form_submit', {
        form: form.getAttribute('id') || form.getAttribute('name') || 'contact-form',
      })
    }

    document.addEventListener('click', onClick, true)
    document.addEventListener('focusin', onFocus, true)
    document.addEventListener('submit', onSubmit, true)
    return () => {
      document.removeEventListener('click', onClick, true)
      document.removeEventListener('focusin', onFocus, true)
      document.removeEventListener('submit', onSubmit, true)
    }
  }, [])

  return null
}
