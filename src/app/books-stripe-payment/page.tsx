import { CheckoutPanel } from '@/components/commerce/CheckoutPanel'
import { TemplatePage } from '@/components/templates/TemplatePage'
import { buildMetadata } from '@/lib/seo'

export const revalidate = 3600

export async function generateMetadata() {
  return buildMetadata({ title: 'Books payment page', description: 'Complete your book purchase securely.', path: '/books-stripe-payment' })
}

/**
 * Legacy book payment surface. NOTE: next.config.js currently redirects this
 * URL to /books?ref=stripe-payment, so this page is only reached when that
 * legacy redirect is removed. It renders the same "pay what you want" checkout
 * as /checkout for the reference free ebook.
 */
export default function Page() {
  return (
    <TemplatePage slug="books-stripe-payment">
      <CheckoutPanel
        entityType="book"
        entityId={50151}
        title="Start Where You Are - Free Ebook"
        description="Ready to take the leap? This book equips you with the essential knowledge and tools to launch your own product or service business, using what you already have."
        prices={[{ currency: 'USD', price: 0, priceType: 'FREE', interval: null }]}
        free
      />
    </TemplatePage>
  )
}
