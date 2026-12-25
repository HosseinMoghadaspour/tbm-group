export type SocialLink = {
  label: string
  href: string
  title?: string
}

const configured = (value: string | undefined): string | undefined => {
  const url = value?.trim()
  return url && /^https?:\/\//i.test(url) ? url : undefined
}

/**
 * Public social profiles are intentionally environment-driven: they only
 * appear after TBM supplies its official, verified profile URLs.
 */
export const socialLinks: SocialLink[] = [
  { label: 'LinkedIn', href: configured(process.env.NEXT_PUBLIC_LINKEDIN_URL) },
  { label: 'Instagram', href: configured(process.env.NEXT_PUBLIC_INSTAGRAM_URL) },
  { label: 'Telegram', href: configured(process.env.NEXT_PUBLIC_TELEGRAM_URL) },
  { label: 'Telegram Story', href: configured(process.env.NEXT_PUBLIC_TELEGRAM_STORY_URL) },
  { label: 'Eitaa', href: configured(process.env.NEXT_PUBLIC_EITAA_URL) },
  { label: 'Rubika', href: configured(process.env.NEXT_PUBLIC_RUBIKA_URL) },
  {
    label: 'Bale',
    href: configured(process.env.NEXT_PUBLIC_BALE_URL),
    title: 'ups ترانس استابلایزر خورشیدی موتوربرق',
  },
  { label: 'YouTube', href: configured(process.env.NEXT_PUBLIC_YOUTUBE_URL) },
  { label: 'Aparat', href: configured(process.env.NEXT_PUBLIC_APARAT_URL) },
  { label: 'WhatsApp', href: configured(process.env.NEXT_PUBLIC_WHATSAPP_URL) },
].filter((link): link is SocialLink => Boolean(link.href))
