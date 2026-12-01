import { pageMeta } from '@/lib/page-metadata'
import { PublicShell } from '@/components/site/PublicShell'
export const revalidate = 3600

export async function generateMetadata() {
  return pageMeta('content-creation-school')
}

export default function Page() {
  return <PublicShell page="content-creation-school"></PublicShell>
}
