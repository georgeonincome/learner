import type { Metadata } from 'next'
import { InfoPage } from '@/components/site/InfoPage'
import { pageMeta } from '@/lib/page-metadata'

export const revalidate = 3600
export async function generateMetadata(): Promise<Metadata> {
  return pageMeta("community-detail")
}

export default function Page() {
  return (
    <InfoPage
      slug="community-detail"
      title={"Community detail"}
      description={"Community spaces are available to signed-in members. Sign in to open your groups and discussions."}
      action={{ label: "Sign in", href: "/signin" }}
    />
  )
}
