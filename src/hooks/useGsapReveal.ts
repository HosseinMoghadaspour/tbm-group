'use client'

import gsap from 'gsap'
import { useEffect, useRef } from 'react'

export function useGsapReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null)

  useEffect(() => {
    if (!ref.current) return

    const ctx = gsap.context(() => {
      gsap.from(ref.current, {
        opacity: 0,
        y: 40,
        duration: 0.8,
        ease: 'power3.out',
      })
    }, ref)

    return () => ctx.revert()
  }, [])

  return ref
}
