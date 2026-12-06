import type { Metadata } from 'next'
import { getCourse, getBook, getPrices } from '@/lib/content'
import { CourseDetail } from '@/components/commerce/CourseDetail'
import { buildMetadata, courseLd, productLd } from '@/lib/seo'
import { JsonLd } from '@/components/seo/JsonLd'

type Params = Promise<{ slug: string; id: string }>

/**
 * Course detail (M5). DB-driven real template (not a DOM replay). Params cover
 * every published course plus the legacy slugs the reference links to.
 *
 * Ownership is per-user, so this route is rendered at request time (cookies are
 * read by CourseDetail) — never statically cached as one shared HTML page.
 */
export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const n = await params
  const course = (await getCourse(n.slug)) ?? (await getCourse(n.id))
  if (course) {
    if (course.status !== 'published') return { title: 'Course not found' }
    return buildMetadata({
      title: course.seo_title || course.title,
      description: course.seo_description || course.short_description || course.description.slice(0, 155),
      path: `/course-detail/${course.slug}/${course.id}`,
      ogImage: course.og_image ?? undefined,
      canonical: course.canonical ?? undefined,
      noIndex: !!course.no_index,
      suffixBrand: false,
    })
  }
  // Books are also surfaced through this route (e.g. /course-detail/<slug>/<id>).
  const book = (await getBook(n.slug)) ?? (await getBook(n.id))
  if (book) {
    if (book.status !== 'published') return { title: 'Book not found' }
    return buildMetadata({
      title: book.seo_title || book.title,
      description: book.seo_description || book.description.slice(0, 155),
      path: `/course-detail/${book.slug}/${book.id}`,
      ogImage: book.og_image ?? undefined,
      canonical: book.canonical ?? undefined,
      noIndex: !!book.no_index,
      suffixBrand: false,
    })
  }
  return { title: 'Course not found' }
}

export default async function Page({ params }: { params: Params }) {
  const n = await params
  const course = (await getCourse(n.slug)) ?? (await getCourse(n.id))
  const book = course ? null : ((await getBook(n.slug)) ?? (await getBook(n.id)))
  const entityType = course ? 'course' : 'book'
  const entityId = course?.id ?? book?.id
  const title = course?.title ?? book?.title ?? ''
  const description = course?.short_description || course?.description || book?.description || ''
  const path = `/course-detail/${course?.slug ?? book?.slug}/${entityId}`
  const prices = entityId ? await getPrices(entityType, entityId) : []
  const price = prices.find((p) => p.is_default) ?? prices[0]
  const priceType = price?.price_type ?? 'FREE'
  const isPwyp = priceType === 'PWYW'
  const amount = Number(price?.price ?? 0)

  const ld: any[] = []
  if (course) ld.push(courseLd(course))
  if (title && entityId) {
    ld.push(productLd({
      name: title,
      description,
      path,
      ...(isPwyp || priceType === 'FREE' || amount <= 0
        ? { price: 0, currency: price?.currency ?? 'USD' }
        : { price: amount, currency: price?.currency ?? 'USD' }),
    }))
  }

  return (
    <>
      {ld.length ? <JsonLd data={ld} /> : null}
      <CourseDetail slug={n.slug} id={n.id} />
    </>
  )
}
