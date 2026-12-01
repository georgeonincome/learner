import type { Metadata } from 'next'
import { InfoPage } from '@/components/site/InfoPage'
import { pageMeta } from '@/lib/page-metadata'

export const revalidate = 3600
export async function generateMetadata(): Promise<Metadata> {
  return pageMeta("groups")
}

export default function Page() {
  return (
    <InfoPage
      slug="groups"
      title={"Savvypro Business Academy \u2014 Digital Marketing Mastery"}
      description={"BEGINNER TO EXPERT. Learn practical Digital Marketing skills and business strategies to help you build a business, get more clients, build your brand and monetize your passion, experience, knowledge and expertise."}
      action={{ label: "Explore courses", href: "/courses" }}
    />
  )
}
