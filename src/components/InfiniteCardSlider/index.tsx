'use client'

import Image from 'next/image'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { gsap } from 'gsap'
import { ChevronLeft, ChevronRight, MoveHorizontal } from 'lucide-react'

import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'

import styles from './infinite-slider.module.css'

export type InfiniteSliderItem = {
  title: string
  description: string
  image: string
  href: string
}

type Props = {
  items: InfiniteSliderItem[]
  locale: Locale
  viewLabel: string
}

const COPIES = 3
const DRAG_SENSITIVITY = 1.15

const labels = {
  fa: {
    previous: 'کارت قبلی',
    next: 'کارت بعدی',
    hint: 'بکشید یا از دکمه‌ها استفاده کنید',
    of: 'از',
  },
  en: {
    previous: 'Previous card',
    next: 'Next card',
    hint: 'Drag the cards or use the arrows',
    of: 'of',
  },
  ar: {
    previous: 'البطاقة السابقة',
    next: 'البطاقة التالية',
    hint: 'اسحب البطاقات أو استخدم الأسهم',
    of: 'من',
  },
} as const

const numberFormat = (locale: Locale) =>
  new Intl.NumberFormat(locale === 'fa' ? 'fa-IR' : locale === 'ar' ? 'ar-EG' : 'en-US', {
    minimumIntegerDigits: 2,
  })

export function InfiniteCardSlider({ items, locale, viewLabel }: Props) {
  const stageRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<Array<HTMLElement | null>>([])
  const positionRef = useRef(0)
  const cardWidthRef = useRef(280)
  const tweenRef = useRef({ position: 0 })
  const frontIndexRef = useRef(0)
  const draggingRef = useRef(false)
  const movedRef = useRef(false)
  const pausedRef = useRef(false)
  const suppressClickRef = useRef(false)
  const startRef = useRef({ x: 0, position: 0 })
  const velocityRef = useRef({ x: 0, time: 0, velocity: 0 })
  const [active, setActive] = useState(0)

  const total = items.length * COPIES
  const t = labels[locale] ?? labels.fa
  const format = numberFormat(locale)
  const PrevIcon = locale === 'en' ? ChevronLeft : ChevronRight
  const NextIcon = locale === 'en' ? ChevronRight : ChevronLeft
  const ViewIcon = locale === 'en' ? ChevronRight : ChevronLeft

  const apply = useCallback(() => {
    const stage = stageRef.current
    if (!stage) return

    const cardWidth =
      cardRefs.current.find((card): card is HTMLElement => Boolean(card))?.offsetWidth || 280
    cardWidthRef.current = cardWidth
    const spacing = cardWidth * 0.68

    let frontIndex = 0
    let frontDistance = Number.POSITIVE_INFINITY

    cardRefs.current.forEach((card, index) => {
      if (!card) return

      // Wrap the offset around the full duplicated set so the row loops
      // seamlessly in both directions.
      let offset = index - positionRef.current
      offset = ((offset % total) + total) % total
      if (offset > total / 2) offset -= total

      const distance = Math.abs(offset)
      const visible = distance < 3.1
      const isActive = distance < 0.5
      const x = offset * spacing
      const z = -distance * 78
      const scale = Math.max(0.58, 1 - distance * 0.135)
      const rotateY = offset * -8

      card.style.transform =
        'translate(-50%, -50%) translate3d(' +
        x.toFixed(2) +
        'px, 0px, ' +
        z.toFixed(2) +
        'px) rotateY(' +
        rotateY.toFixed(2) +
        'deg) scale(' +
        scale.toFixed(3) +
        ')'
      card.style.opacity = visible ? Math.max(0.12, 1 - distance * 0.32).toFixed(3) : '0'
      card.style.visibility = visible ? 'visible' : 'hidden'
      card.style.zIndex = String(Math.round(200 - distance * 10))
      card.style.pointerEvents = distance < 2.2 ? 'auto' : 'none'
      card.dataset.active = isActive ? 'true' : 'false'
      card.setAttribute('aria-hidden', isActive ? 'false' : 'true')

      const link = card.querySelector<HTMLAnchorElement>('a')
      if (link) link.tabIndex = isActive ? 0 : -1

      if (distance < frontDistance) {
        frontDistance = distance
        frontIndex = index
      }
    })

    frontIndexRef.current = frontIndex
  }, [total])

  const updateActive = useCallback(() => {
    setActive(frontIndexRef.current % items.length)
  }, [items.length])

  const snapTo = useCallback(
    (target: number) => {
      const state = tweenRef.current
      gsap.killTweensOf(state)
      state.position = positionRef.current
      gsap.to(state, {
        position: target,
        duration: 0.85,
        ease: 'power3.out',
        onUpdate: () => {
          positionRef.current = state.position
          apply()
        },
        onComplete: updateActive,
      })
    },
    [apply, updateActive],
  )

  const snapTarget = useCallback(() => Math.round(positionRef.current), [])

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return

    const tween = tweenRef.current
    apply()
    stage.classList.add(styles.ready)

    const observer = new ResizeObserver(() => apply())
    observer.observe(stage)
    window.addEventListener('resize', apply)

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', apply)
      gsap.killTweensOf(tween)
      stage.classList.remove(styles.ready)
    }
  }, [apply])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const timer = window.setInterval(() => {
      if (pausedRef.current || draggingRef.current || document.hidden) return
      snapTo(snapTarget() + 1)
    }, 6500)

    return () => window.clearInterval(timer)
  }, [snapTarget, snapTo])

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    gsap.killTweensOf(tweenRef.current)
    draggingRef.current = true
    movedRef.current = false
    startRef.current = { x: event.clientX, position: positionRef.current }
    velocityRef.current = { x: event.clientX, time: performance.now(), velocity: 0 }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return
    const delta = event.clientX - startRef.current.x
    if (Math.abs(delta) > 6) movedRef.current = true

    const now = performance.now()
    const elapsed = now - velocityRef.current.time
    if (elapsed > 0) {
      velocityRef.current.velocity = (event.clientX - velocityRef.current.x) / elapsed
    }
    velocityRef.current.x = event.clientX
    velocityRef.current.time = now

    positionRef.current =
      startRef.current.position + delta / (cardWidthRef.current * DRAG_SENSITIVITY)
    apply()
  }

  const finishDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return
    draggingRef.current = false
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }

    if (movedRef.current) {
      suppressClickRef.current = true
      window.setTimeout(() => {
        suppressClickRef.current = false
      }, 260)

      // A light inertia projection keeps the drag feeling like the GSAP
      // reference demo without pulling in a heavier plugin.
      const momentum = Math.max(
        -3,
        Math.min(
          3,
          (velocityRef.current.velocity * 160) /
            (cardWidthRef.current * DRAG_SENSITIVITY),
        ),
      )
      snapTo(Math.round(positionRef.current + momentum))
    } else {
      updateActive()
    }
  }

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      snapTo(snapTarget() - 1)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      snapTo(snapTarget() + 1)
    }
  }

  const handleClickCapture = (event: ReactMouseEvent<HTMLDivElement>) => {
    if (suppressClickRef.current) {
      event.preventDefault()
      event.stopPropagation()
    }
  }

  return (
    <div className={styles.slider} dir={locale === 'en' ? 'ltr' : 'rtl'}>
      <div
        ref={stageRef}
        className={styles.stage}
        role="region"
        aria-roledescription="carousel"
        aria-label={locale === 'en' ? 'TBM image gallery' : locale === 'ar' ? 'معرض صور TBM' : 'گالری تصاویر TBM'}
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onPointerEnter={() => {
          pausedRef.current = true
        }}
        onPointerLeave={() => {
          pausedRef.current = false
          if (draggingRef.current) {
            draggingRef.current = false
            snapTo(snapTarget())
          }
        }}
        onFocus={() => {
          pausedRef.current = true
        }}
        onBlur={() => {
          pausedRef.current = false
        }}
        onKeyDown={handleKeyDown}
        onClickCapture={handleClickCapture}
      >
        <div className={styles.floor} aria-hidden="true" />
        <div className={styles.orbit} aria-hidden="true" />
        {Array.from({ length: COPIES }).flatMap((_, copy) =>
          items.map((item, index) => {
            const key = copy * items.length + index
            return (
              <article
                key={key}
                ref={(element) => {
                  cardRefs.current[key] = element
                }}
                className={styles.card}
                style={{ opacity: 0 }}
              >
                <Link href={item.href} className={styles.cardLink} draggable={false}>
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="(max-width: 720px) 78vw, (max-width: 1100px) 44vw, 470px"
                    className={styles.image}
                    draggable={false}
                  />
                  <span className={styles.shade} aria-hidden="true" />
                  <span className={styles.index}>{format.format(index + 1)}</span>
                  <div className={styles.body}>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                    <span className={styles.view}>
                      {viewLabel}
                      <ViewIcon size={14} aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </article>
            )
          }),
        )}
      </div>

      <div className={styles.controls}>
        <button
          type="button"
          className={styles.navButton}
          onClick={() => snapTo(snapTarget() - 1)}
          aria-label={t.previous}
        >
          <PrevIcon size={19} aria-hidden="true" />
        </button>

        <div className={styles.counter} aria-live="polite">
          <strong>{format.format(active + 1)}</strong>
          <span>
            {t.of} {format.format(items.length)}
          </span>
        </div>

        <div className={styles.progress} aria-hidden="true">
          <span
            className={styles.progressFill}
            style={{ width: ((active + 1) / items.length) * 100 + '%' }}
          />
        </div>

        <button
          type="button"
          className={styles.navButton}
          onClick={() => snapTo(snapTarget() + 1)}
          aria-label={t.next}
        >
          <NextIcon size={19} aria-hidden="true" />
        </button>
      </div>

      <p className={styles.hint}>
        <MoveHorizontal size={14} aria-hidden="true" />
        {t.hint}
      </p>
    </div>
  )
}
