/**
 * Electronic trust seal (نماد اعتماد الکترونیکی).
 *
 * The ID and code are public and were carried over from the legacy site; the
 * environment variables let TBM replace them after the domain is re-verified
 * without editing code. The seal must be served by eNamad itself, so a plain
 * <img> is used instead of the Next.js image optimizer (the seal checks the
 * referrer and domain).
 */
const ENAMAD_ID = process.env.NEXT_PUBLIC_ENAMAD_ID?.trim() || '120900'
const ENAMAD_CODE = process.env.NEXT_PUBLIC_ENAMAD_CODE?.trim() || 'IGx0FTlHChG8BpS1XAcM'

type EnamadSealProps = {
  className?: string
  label?: string
}

export function EnamadSeal({ className, label = 'نماد اعتماد الکترونیکی' }: EnamadSealProps) {
  if (!ENAMAD_ID || !ENAMAD_CODE) return null

  const link = `https://trustseal.enamad.ir/?id=${ENAMAD_ID}&Code=${ENAMAD_CODE}`
  const image = `https://trustseal.enamad.ir/logo.aspx?id=${ENAMAD_ID}&Code=${ENAMAD_CODE}`

  return (
    <a
      className={className}
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      referrerPolicy="origin"
      aria-label={label}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image}
        alt={label}
        width={125}
        height={136}
        referrerPolicy="origin"
        loading="lazy"
      />
    </a>
  )
}
