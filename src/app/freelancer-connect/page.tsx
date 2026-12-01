import type { Metadata } from 'next'
import { InfoPage } from '@/components/site/InfoPage'
import { pageMeta } from '@/lib/page-metadata'

export const revalidate = 3600
export async function generateMetadata(): Promise<Metadata> {
  return pageMeta("freelancer-connect")
}

export default function Page() {
  return (
    <InfoPage
      slug="freelancer-connect"
      title={"Freelancer Connect"}
      description={"Skilled freelancers help you get things done in your business. Tell us what you need and we will match you with the right person."}
      action={{ label: "Browse courses", href: "/courses" }}
    />
  )
}
