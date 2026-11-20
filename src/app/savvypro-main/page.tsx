import { TemplatePage } from '@/components/templates/TemplatePage'
import { buildMetadata } from '@/lib/seo'

export const revalidate = 3600

export async function generateMetadata() {
  return buildMetadata({ title: 'SavvyPro main site', description: 'The main SavvyPro digital skills site — courses, books and coaching.', path: '/savvypro-main' })
}

export default function Page() {
  return <TemplatePage slug="savvypro-main" />
}
