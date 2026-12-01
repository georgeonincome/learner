import { pageMeta } from '@/lib/page-metadata'
import { PublicShell } from '@/components/site/PublicShell'
export const revalidate = 3600

export async function generateMetadata() {
  return pageMeta('business-solutions')
}

export default function Page() {
  return <PublicShell page="business-solutions"></PublicShell>
}
