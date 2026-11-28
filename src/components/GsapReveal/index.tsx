'use client'

import React from 'react'

import { useGsapReveal } from '@/hooks/useGsapReveal'

type GsapRevealProps = {
  children: React.ReactNode
  className?: string
}

export const GsapReveal: React.FC<GsapRevealProps> = ({ children, className }) => {
  const ref = useGsapReveal<HTMLDivElement>()

  return (
    <div className={className} ref={ref}>
      {children}
    </div>
  )
}
