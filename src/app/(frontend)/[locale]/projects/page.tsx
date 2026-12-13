import type { Metadata } from 'next'
import { permanentRedirect } from 'next/navigation'
import type { Locale } from '@/i18n/routing'

type Props = { params: Promise<{ locale: Locale }> }

export default async function ProjectsAlias({ params }: Props): Promise<never> {
  const { locale } = await params
  permanentRedirect('/' + locale + '/applications')
}

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'Applications | TBM Group',
    robots: { index: false, follow: true },
  }
}
