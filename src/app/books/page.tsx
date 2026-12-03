import type { Metadata } from 'next'
import Link from 'next/link'
import { listBookCards } from '@/lib/content'
import { PublicShell } from '@/components/site/PublicShell'
import { pageMeta } from '@/lib/page-metadata'
import '@/styles/marketplace.css'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  return pageMeta('books')
}

export default async function BooksPage() {
  const books = await listBookCards()

  return (
    <PublicShell page="books">
      <div className="marketplace-ref books-ref">
        <div className="container">
          {/* Hero */}
          <section className="books-hero">
            <h1>Books</h1>
            <p>Free and paid guides you can read online, listen to, or add to your library.</p>
          </section>

          {/* Book grid */}
          <div className="mp_grid books-grid">
            {books.map((b) => {
              const isFree = b.price <= 0 || b.priceType === 'FREE'
              return (
                <div className="marketplace_crd" key={b.id}>
                  <Link href={`/course-detail/${b.slug}/${b.id}`} className="marketplace_crd_inr">
                    <div className="marketplace_crd_top">
                      <span className="marketplace_crd_tag">{b.format}</span>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {b.image
                        ? <img src={b.image} alt={b.title} className="marketplace_crd_img" loading="lazy" />
                        : <div className="marketplace_crd_img" style={{ background: '#f3f4f6' }} />}
                    </div>
                    <div className="marketplace_crd_dtls">
                      <div>
                        <div className="marketplace_crd_titl">{b.title}</div>
                        <p className="marketplace_crd_txt">
                          By {b.author}{b.pages ? ` · ${b.pages} pages` : ''}
                        </p>
                      </div>
                      <div>
                        <div className="marketplace_crd_price">
                          {isFree ? <span className="free">Free</span> : <>{b.currency} {b.price.toFixed(2)}</>}
                        </div>
                        <div className="marketplace_crd_dtls_btm">
                          <ul className="marketplace_crd_dtls_btm_ul">
                            <li>{b.format}</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>
              )
            })}
          </div>

          {books.length === 0 ? <div className="mp_empty">No books available right now.</div> : null}

          {/* Buy Paperback (reference callout) */}
          <section className="books-paperback">
            <h2>Prefer a paperback?</h2>
            <p>Grab a physical copy from our Amazon store.</p>
            <a
              href="https://www.amazon.com/stores/author/B0C3YVVJKT"
              target="_blank"
              rel="noopener noreferrer"
              className="books-paperback_btn"
            >
              Buy on Amazon
            </a>
          </section>
        </div>
      </div>
    </PublicShell>
  )
}