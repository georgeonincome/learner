import type { Metadata } from 'next'
import { InfoPage } from '@/components/site/InfoPage'
import { pageMeta } from '@/lib/page-metadata'

export const revalidate = 3600
export async function generateMetadata(): Promise<Metadata> {
  return pageMeta("freelancing-free-tips")
}

export default function Page() {
  return (
    <InfoPage
      slug="freelancing-free-tips"
      title={"Freelancing FREE TIPS"}
      description={"Practical, free advice on starting and growing a freelancing business."}
      action={{ label: "Read the blog", href: "/blog" }}
    />
  )
}
