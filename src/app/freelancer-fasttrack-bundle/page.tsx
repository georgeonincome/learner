import type { Metadata } from 'next'
import { InfoPage } from '@/components/site/InfoPage'
import { pageMeta } from '@/lib/page-metadata'

export const revalidate = 3600
export async function generateMetadata(): Promise<Metadata> {
  return pageMeta("freelancer-fasttrack-bundle")
}

export default function Page() {
  return (
    <InfoPage
      slug="freelancer-fasttrack-bundle"
      title={"Freelancer FastTrack Bundle"}
      description={"A practical bundle for building a freelancing business \u2014 skills, templates and guided action."}
      action={{ label: "Explore freelancing", href: "/freelancers" }}
    />
  )
}
