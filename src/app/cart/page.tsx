import { CartPanel } from '@/components/commerce/CartPanel'
import { TemplatePage } from '@/components/templates/TemplatePage'
import { CONTAINER } from '@/lib/layout'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Your cart — SavvyPro', description: 'Review the items in your cart.' }

export default function CartPage() {
  return (
    <TemplatePage slug="cart">
      <section className="min-h-[calc(100vh-72px)] bg-white py-8">
        <div className={`${CONTAINER}`}>
          <div className="mb-6 flex items-center gap-3 text-[#101b2f]">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            <h1 className="text-[15px] font-bold">Your Cart</h1>
          </div>
          <CartPanel />
        </div>
      </section>
    </TemplatePage>
  )
}
