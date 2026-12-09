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

    const cleanups: Array<() => void> = []

    // Keep this component wrapper-free so it never wraps server-rendered JSON-LD.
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

      gsap.utils.toArray<HTMLElement>('[data-motion="depth"]').forEach((element) => {
        gsap.fromTo(
          element,
          { autoAlpha: 0, y: 28, scale: 0.96, rotationY: -8, rotationX: 5 },
          {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            rotationY: 0,
            rotationX: 0,
            duration: 1.15,
            ease: 'power3.out',
            clearProps: 'filter',
          },
        )

        const main = element.querySelector<HTMLElement>('.visualMain')
        const product = element.querySelector<HTMLElement>('.visualProduct')
        const parallaxLayers = Array.from(
          element.querySelectorAll<HTMLElement>('[data-depth]'),
        ).filter((layer) => layer !== main && layer !== product)
        const supportsPointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches

        if (!supportsPointer || !main) return

        const onPointerMove = (event: PointerEvent) => {
          const bounds = element.getBoundingClientRect()
          const x = (event.clientX - bounds.left) / bounds.width - 0.5
          const y = (event.clientY - bounds.top) / bounds.height - 0.5

          gsap.to(main, {
            rotationY: -5 + x * 12,
            rotationX: 1 - y * 9,
            x: x * 10,
            y: y * 7,
            duration: 0.55,
            ease: 'power3.out',
            overwrite: 'auto',
          })
          if (product) {
            gsap.to(product, {
              x: x * -18,
              y: y * -12,
              rotation: 4 + x * 4,
              duration: 0.65,
              ease: 'power3.out',
              overwrite: 'auto',
            })
          }

          // Depth layers (halo, orbit rings, floating chips) drift at
          // different strengths to sell the three-dimensional scene.
          parallaxLayers.forEach((layer) => {
            const depth = Number(layer.dataset.depth || 12)
            gsap.to(layer, {
              x: x * depth,
              y: y * depth,
              duration: 0.7,
              ease: 'power3.out',
              overwrite: 'auto',
            })
          })
        }

        const onPointerLeave = () => {
          gsap.to(main, {
            rotationY: -5,
            rotationX: 1,
            x: 0,
            y: 0,
            duration: 0.8,
            ease: 'power3.out',
            overwrite: 'auto',
          })
          if (product) {
            gsap.to(product, {
              x: 0,
              y: 0,
              rotation: 4,
              duration: 0.8,
              ease: 'power3.out',
              overwrite: 'auto',
            })
          }

          parallaxLayers.forEach((layer) => {
            gsap.to(layer, {
              x: 0,
              y: 0,
              duration: 0.9,
              ease: 'power3.out',
              overwrite: 'auto',
            })
          })
        }

        element.addEventListener('pointermove', onPointerMove)
        element.addEventListener('pointerleave', onPointerLeave)
        cleanups.push(() => {
          element.removeEventListener('pointermove', onPointerMove)
          element.removeEventListener('pointerleave', onPointerLeave)
        })
      })

      gsap.utils.toArray<HTMLElement>('[data-motion="chat-float"]').forEach((element) => {
        gsap.to(element, {
          y: -7,
          rotationY: 2,
          duration: 4.2,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        })
      })

      gsap.utils.toArray<HTMLElement>('[data-motion="ambient"]').forEach((element) => {
        gsap.to(element, {
          y: -13,
          rotation: 3,
          duration: 5.5,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        })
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

      gsap.utils.toArray<HTMLElement>('[data-motion="depth-stagger"]').forEach((group) => {
        const items = Array.from(group.children) as HTMLElement[]
        if (!items.length) return

        gsap.fromTo(
          items,
          {
            autoAlpha: 0,
            y: 30,
            z: -45,
            scale: 0.94,
            rotationX: 8,
            transformPerspective: 1000,
            transformOrigin: 'center bottom',
          },
          {
            autoAlpha: 1,
            y: 0,
            z: 0,
            scale: 1,
            rotationX: 0,
            duration: 0.9,
            stagger: 0.1,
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

      gsap.utils.toArray<HTMLElement>('[data-motion="scroll-3d"]').forEach((element) => {
        gsap.fromTo(
          element,
          {
            rotateX: 7,
            y: 42,
            scale: 0.975,
            transformPerspective: 1300,
            transformOrigin: 'center top',
          },
          {
            rotateX: 0,
            y: 0,
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: element,
              start: 'top 92%',
              end: 'top 58%',
              scrub: 0.8,
            },
          },
        )
      })

      const supportsPointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
      if (supportsPointer) {
        gsap.utils.toArray<HTMLElement>('[data-motion-tilt="true"]').forEach((group) => {
          Array.from(group.children).forEach((child) => {
            const card = child as HTMLElement
            const shine = card.querySelector<HTMLElement>('[data-shine]')

            const onPointerMove = (event: PointerEvent) => {
              const bounds = card.getBoundingClientRect()
              const x = (event.clientX - bounds.left) / bounds.width - 0.5
              const y = (event.clientY - bounds.top) / bounds.height - 0.5

              gsap.to(card, {
                rotationY: x * 9,
                rotationX: y * -8,
                z: 18,
                scale: 1.015,
                transformPerspective: 1000,
                duration: 0.35,
                ease: 'power2.out',
                overwrite: 'auto',
              })

              if (shine) {
                shine.style.setProperty('--shine-x', `${(x + 0.5) * 100}%`)
                shine.style.setProperty('--shine-y', `${(y + 0.5) * 100}%`)
                shine.style.opacity = '1'
              }
            }

            const onPointerLeave = () => {
              gsap.to(card, {
                rotationY: 0,
                rotationX: 0,
                z: 0,
                scale: 1,
                duration: 0.5,
                ease: 'power3.out',
                overwrite: 'auto',
              })

              if (shine) shine.style.opacity = '0'
            }

            card.addEventListener('pointermove', onPointerMove)
            card.addEventListener('pointerleave', onPointerLeave)
            cleanups.push(() => {
              card.removeEventListener('pointermove', onPointerMove)
              card.removeEventListener('pointerleave', onPointerLeave)
            })
          })
        })
      }
    }, document.body)

    const refreshId = window.setTimeout(() => ScrollTrigger.refresh(), 120)

    return () => {
      window.clearTimeout(refreshId)
      cleanups.forEach((cleanup) => cleanup())
      context.revert()
    }
  }, [pathname])

  return null
}
