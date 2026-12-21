import clsx from 'clsx'
import React from 'react'

import { BrandLogo } from '@/components/BrandLogo'

interface Props {
  className?: string
  loading?: 'lazy' | 'eager'
  priority?: 'auto' | 'high' | 'low'
}

/** Backwards-compatible wrapper around the official TBM Group logo. */
export const Logo = (props: Props) => {
  const { loading: loadingFromProps, priority: priorityFromProps, className } = props

  const loading = loadingFromProps || 'lazy'
  const priority = priorityFromProps || 'low'

  return (
    <BrandLogo
      alt="گروه صنعتی TBM"
      className={clsx('max-w-[9.375rem] w-full h-[34px]', className)}
      height={34}
      width={193}
      priority={priority === 'high' || loading === 'eager'}
    />
  )
}
