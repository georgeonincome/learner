import type { Metadata } from 'next'
import { LegalPage } from '@/components/site/LegalPage'
import { LEGAL_CONTENT } from '@/content/legal'
import { pageMeta } from '@/lib/page-metadata'

export const revalidate = 3600
export async function generateMetadata(): Promise<Metadata> {
  return pageMeta('savvypro-refund-policy')
}

export default function Page() {
  const content = LEGAL_CONTENT['savvypro-refund-policy']!
  return <LegalPage slug="savvypro-refund-policy" title={content.title} paragraphs={content.paragraphs} />
}
