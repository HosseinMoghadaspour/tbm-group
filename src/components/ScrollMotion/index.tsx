'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

export function ScrollMotion() {
  const pathname = usePathname()

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    gsap.registerPlugin(ScrollTrigger)

    // This component deliberately renders no wrapper. In particular, it must not
    // wrap server-rendered JSON-LD script elements in a client component.
    const context = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-motion="hero"]').forEach((element, index) => {
        gsap.fromTo(
          element,
          { autoAlpha: 0, y: 25, filter: 'blur(7px)' },
          {
            autoAlpha: 1,
            y: 0,
            filter: 'blur(0px)',
            duration: 0.9,
            delay: index * 0.11,
            ease: 'power3.out',
            clearProps: 'filter',
          },
        )
      })

      gsap.utils.toArray<HTMLElement>('[data-motion="reveal"]').forEach((element) => {
        gsap.fromTo(
          element,
          { autoAlpha: 0, y: 34, filter: 'blur(5px)' },
          {
            autoAlpha: 1,
            y: 0,
            filter: 'blur(0px)',
            duration: 0.82,
            ease: 'power3.out',
            clearProps: 'filter',
            scrollTrigger: {
              trigger: element,
              start: 'top 88%',
              once: true,
            },
          },
        )
      })

      gsap.utils.toArray<HTMLElement>('[data-motion="stagger"]').forEach((group) => {
        const items = Array.from(group.children).filter(
          (child) => !(child as HTMLElement).dataset.motionSkip,
        )
        if (!items.length) return

        gsap.fromTo(
          items,
          { autoAlpha: 0, y: 25, scale: 0.985 },
          {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: 0.72,
            stagger: 0.085,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: group,
              start: 'top 88%',
              once: true,
            },
          },
        )
      })
    }, document.body)

    const refreshId = window.setTimeout(() => ScrollTrigger.refresh(), 120)

    return () => {
      window.clearTimeout(refreshId)
      context.revert()
    }
  }, [pathname])

  return null
}
