import type { Post } from '@/payload-types'
import type { Locale } from '@/i18n/routing'
import { editorialProfileByLocale } from '@/data/defaultPosts'
import { getServerSideURL } from './getURL'

type EditorialInput = Partial<NonNullable<Post['editorial']>> | null | undefined

export type ResolvedEditorial = {
  authorName: string
  authorRole: string
  authorBio: string
  reviewerName: string
  reviewerRole: string
  reviewNote: string
  reviewedAt?: string
}

const cleanText = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  return trimmed || undefined
}

/**
 * Normalizes an explicit editorial review date. It intentionally never falls
 * back to `updatedAt` or `publishedAt`: a content edit is not a technical
 * review, and `dateReviewed` must only be emitted when a review date was
 * actually recorded.
 */
export const normalizeEditorialDate = (value: unknown): string | undefined => {
  const raw = cleanText(value)
  if (!raw) return undefined
  const parsed = new Date(raw)
  return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString()
}

export const resolveEditorialProfile = (
  locale: Locale,
  input?: EditorialInput,
): ResolvedEditorial => {
  const fallback = editorialProfileByLocale[locale]
  return {
    authorName: cleanText(input?.authorName) || fallback.authorName,
    authorRole: cleanText(input?.authorRole) || fallback.authorRole,
    authorBio: cleanText(input?.authorBio) || fallback.authorBio,
    reviewerName: cleanText(input?.reviewerName) || fallback.reviewerName,
    reviewerRole: cleanText(input?.reviewerRole) || fallback.reviewerRole,
    reviewNote: cleanText(input?.reviewNote) || fallback.reviewNote,
    reviewedAt: normalizeEditorialDate(input?.reviewedAt),
  }
}

export const formatEditorialDate = (value: unknown, locale: Locale): string | undefined => {
  const iso = normalizeEditorialDate(value)
  if (!iso) return undefined
  return new Intl.DateTimeFormat(locale === 'fa' ? 'fa-IR' : locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'Asia/Tehran',
  }).format(new Date(iso))
}

const ORGANIZATION_REVIEWER_PATTERN =
  /(TBM|گروه صنعتی|مجموعة|تیم|تيم|فريق|واحد|مكتب|team|group|desk|unit|department|organization)/i

/**
 * Gives the reviewer a verifiable identity. Team/desk reviewers are modeled as
 * an Organization attached to the main business entity, while named
 * individual reviewers are emitted as a Person working for that business.
 */
export const buildReviewedBySchema = ({
  locale,
  reviewerName,
  reviewerRole,
}: {
  locale: Locale
  reviewerName?: string | null
  reviewerRole?: string | null
}): Record<string, unknown> | undefined => {
  const name = cleanText(reviewerName)
  if (!name) return undefined

  const role = cleanText(reviewerRole)
  const base = getServerSideURL()
  const businessId = base + '/#business'

  if (ORGANIZATION_REVIEWER_PATTERN.test(name)) {
    return {
      '@type': 'Organization',
      name,
      url: base + '/' + locale + '/about',
      ...(role ? { description: role } : {}),
      parentOrganization: { '@id': businessId },
    }
  }

  return {
    '@type': 'Person',
    name,
    ...(role ? { jobTitle: role } : {}),
    worksFor: { '@id': businessId },
  }
}
