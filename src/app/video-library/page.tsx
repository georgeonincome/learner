import type { Metadata } from 'next'
import { InfoPage } from '@/components/site/InfoPage'
import { pageMeta } from '@/lib/page-metadata'

export const revalidate = 3600
export async function generateMetadata(): Promise<Metadata> {
  return pageMeta("video-library")
}

export default function Page() {
  return (
    <InfoPage
      slug="video-library"
      title={"Video library"}
      description={"This page is currently unpublished. Sorry for the inconvenience \u2014 please check back soon."}
      action={{ label: "Go to home", href: "/" }}
    />
  )
}
