import Image from 'next/image'
import clsx from 'clsx'

type BrandLogoProps = {
  className?: string
  width?: number
  height?: number
  priority?: boolean
  alt?: string
  sizes?: string
}

/**
 * Official TBM Group logo. Centralised so every page uses the same asset,
 * accessible label and optimization settings.
 */
export function BrandLogo({
  className,
  width = 190,
  height = 70,
  priority = false,
  alt = 'گروه صنعتی TBM',
  sizes,
}: BrandLogoProps) {
  return (
    <Image
      src="/tbm-group-logo.png"
      alt={alt}
      width={width}
      height={height}
      priority={priority}
      sizes={sizes}
      className={clsx(className)}
      style={{ height: 'auto' }}
    />
  )
}
