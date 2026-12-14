import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import createMiddleware from 'next-intl/middleware'

import { routing } from './i18n/routing'

const handleI18nRouting = createMiddleware(routing)

export default function proxy(request: NextRequest) {
  // Use a permanent redirect for the root so link equity consolidates on /fa.
  if (request.nextUrl.pathname === '/') {
    const url = request.nextUrl.clone()
    url.pathname = '/' + routing.defaultLocale
    return NextResponse.redirect(url, 308)
  }

  return handleI18nRouting(request)
}

export const config = {
  // Skip Payload admin/API, Next internals, known site files and static assets.
  // Unknown .php/.txt paths still go through the locale middleware so they
  // resolve to a real 404 instead of a production 500.
  matcher: [
    '/((?!admin|api|_next|next/preview|next/exit-preview|next/seed|llms\\.txt|llms-full\\.txt|ai\\.txt|robots\\.txt|sitemap\\.xml|pages-sitemap\\.xml|posts-sitemap\\.xml|presentations-sitemap\\.xml|videos-sitemap\\.xml|favicon\\.ico|.*\\.(?:png|jpg|jpeg|webp|avif|svg|gif|ico|css|js|map|woff|woff2|ttf|eot|mp4|webm|pdf|pptx?)$).*)',
  ],
}
