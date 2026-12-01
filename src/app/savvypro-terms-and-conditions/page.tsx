import type { Metadata } from 'next'
import { LegalPage } from '@/components/site/LegalPage'
import { LEGAL_CONTENT } from '@/content/legal'
import { pageMeta } from '@/lib/page-metadata'

export const revalidate = 3600
export async function generateMetadata(): Promise<Metadata> {
  return pageMeta('savvypro-terms-and-conditions')
}

export default function Page() {
  const content = LEGAL_CONTENT['savvypro-terms-and-conditions']!
  return <LegalPage slug="savvypro-terms-and-conditions" title={content.title} paragraphs={content.paragraphs} />
}
