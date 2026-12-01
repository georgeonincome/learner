import type { Metadata } from 'next'
import { InfoPage } from '@/components/site/InfoPage'
import { pageMeta } from '@/lib/page-metadata'

export const revalidate = 3600
export async function generateMetadata(): Promise<Metadata> {
  return pageMeta("membership")
}

export default function Page() {
  return (
    <InfoPage
      slug="membership"
      title={"Membership Plans"}
      description={"Membership plans unlock the full SavvyPro library, coaching and hands-on support. Browse the plans and choose the right level for you."}
      action={{ label: "See courses", href: "/courses" }}
    />
  )
}
