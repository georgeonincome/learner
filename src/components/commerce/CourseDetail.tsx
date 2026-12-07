import { SmartImage } from '@/components/site/SmartImage'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getCourse, getBook, getCurriculum, getPrices, parseJson } from '@/lib/content'
import type { BookChapter } from '@/lib/content'
import { query } from '@/lib/turso'
import { getCurrentUserId } from '@/lib/session'
import { getProductOwnership, dashboardHref } from '@/lib/ownership'
import { sanitizeChapterHtml } from '@/lib/markdown'
import { AppSurface } from '@/components/layout/AppSurface'
import { ShareButton } from '@/components/commerce/ShareButton'
import { CourseBuyButton, CourseAddToCartButton } from '@/components/commerce/CourseBuyButton'
import courseImages from '@/content/course-images.json'
import '@/styles/course-detail.css'

const COVERS = courseImages as Record<string, string>

const TYPE_LABEL: Record<string, string> = {
  video: 'Video', text: 'Reading', audio: 'Audio', pdf: 'PDF',
  download: 'Download', asgmt: 'Assignment', quiz: 'Quiz',
}

// School owner / default instructor shown when a course has no linked instructor.
const DEFAULT_INSTRUCTOR = { name: 'Susan Mwenda-Mulongoti', avatar: '/media/legacy/avatar-susan.jpg' }
const DEFAULT_THUMB = '/media/legacy/thumb-49794.png'

function LessonIcon({ type }: { type: string }) {
  // Small type glyph inside the round play badge.
  if (type === 'text') {
    return (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 6h16M4 12h16M4 18h10" />
      </svg>
    )
  }
  if (type === 'pdf' || type === 'download') {
    return (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14" />
      </svg>
    )
  }
  // audio / video / default → play triangle
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8 5v14l11-7z" />
    </svg>
  )
}

type Curriculum = { chapter: { id: number; title: string }; lessons: { id: number; title: string; lesson_type: string; is_free: number }[] }[]

/**
 * DB-driven course / book detail, faithfully reproducing the reference EzyCourse
 * "single course" template: primary banner (breadcrumb, title, instructor +
 * Share) and a two-column body (curriculum left, sticky thumbnail/price/Enrol
 * card right). Styling lives in src/styles/course-detail.css, scoped under
 * .course-detail-ref, using the reference's own class names and values.
 *
 * Books (table `books`, e.g. /course-detail/7-steps-to-better-sales-book/900004)
 * render through the SAME template: their Markdown chapters become the
 * curriculum and their default `book` price drives the purchase card.
 */
export async function CourseDetail({ slug, id }: { slug: string; id: string }) {
  const uid = await getCurrentUserId()
  const course = (await getCourse(slug)) ?? (await getCourse(id))
  const book = course ? null : (await getBook(slug)) ?? (await getBook(id))

  if (course && course.status !== 'published') notFound()
  if (!course && (!book || book.status !== 'published')) notFound()

  // ---- Normalise course-or-book into a single view model ----
  let curriculum: Curriculum
  let prices
  let entityType: 'course' | 'book'
  let entityId: number
  let productTitle: string
  let productShort: string
  let productDescription: string
  let authorName: string
  let coverMediaId: string | null
  let fallbackCover: string | null

  if (course) {
    const raw = await getCurriculum(course.id)
    curriculum = raw.map(({ chapter, lessons }) => ({
      chapter: { id: chapter.id, title: chapter.title },
      lessons: lessons.map((l) => ({ id: l.id, title: l.title, lesson_type: l.lesson_type, is_free: l.is_free })),
    }))
    prices = await getPrices('course', course.id)
    entityType = 'course'
    entityId = course.id
    productTitle = course.title
    productShort = course.short_description || ''
    productDescription = course.description || ''
    authorName = DEFAULT_INSTRUCTOR.name
    coverMediaId = course.cover_media_id
    fallbackCover = COVERS[String(course.id)] || null
  } else if (book) {
    const chapters = parseJson<BookChapter[]>(book.chapters, [])
    curriculum = chapters.map((ch, i) => ({
      chapter: { id: i + 1, title: ch.title || `Chapter ${i + 1}` },
      lessons: [{ id: i + 1, title: 'Read', lesson_type: 'text', is_free: 1 }],
    }))
    prices = await getPrices('book', book.id)
    entityType = 'book'
    entityId = book.id
    productTitle = book.title
    productShort = ''
    productDescription = book.description || ''
    authorName = book.author || 'SavvyPro'
    coverMediaId = book.cover_media_id
    fallbackCover = COVERS[String(book.id)] || null
  } else {
    notFound()
  }

  // Bundles have no lessons of their own: their value is the published
  // courses they contain. Surface those members so a bundle detail page has
  // real, navigable content instead of an empty curriculum.
  let bundleMembers: { id: number; slug: string; title: string }[] = []
  if (course?.course_type === 'BUNDLE' && course.bundle_course_ids) {
    const memberIds = parseJson<number[]>(course.bundle_course_ids, [])
    if (memberIds.length) {
      bundleMembers = await query<{ id: number; slug: string; title: string }>(
        `SELECT id, slug, title FROM courses WHERE id IN (${memberIds.map(() => '?').join(',')}) AND status='published' ORDER BY id`,
        memberIds.map(String),
      ).catch(() => [])
    }
  }

  const totalLessons = curriculum.reduce((n, c) => n + c.lessons.length, 0)
  const ownership = await getProductOwnership(uid, entityType, entityId)

  // Dynamic reference tabs: Overview (learning list), Content (curriculum),
  // Description (rich HTML), FAQ (accordion) — each rendered only when present.
  const learningList = course ? parseJson<string[]>(course.learning_list, []) : []
  const faqList = course ? parseJson<{ question: string; answer: string }[]>(course.faq, []) : []
  const hasDescription = /<[a-z][\s\S]*>/i.test(productDescription)
  const tabs: { id: string; label: string }[] = []
  if (learningList.length) tabs.push({ id: 'overview', label: 'Overview' })
  tabs.push({ id: 'content', label: 'Content' })
  if (hasDescription) tabs.push({ id: 'description', label: 'Description' })
  if (faqList.length) tabs.push({ id: 'faq', label: 'FAQ' })
  // Reference highlights the first non-Content tab (Overview/Description), else Content.
  const activeTab = tabs.find((t) => t.id !== 'content')?.id ?? 'content'
  const defaultPrice = prices.find((p) => p.is_default) ?? prices[0]
  const isFree = !defaultPrice || Number(defaultPrice.price) <= 0 || defaultPrice.price_type === 'FREE'

  // Resolve cover image (media table) with a legacy fallback.
  let thumb: string = fallbackCover || DEFAULT_THUMB
  if (coverMediaId) {
    const rows = await query<{ url: string }>('SELECT url FROM media WHERE id = ? LIMIT 1', [coverMediaId])
    if (rows[0]?.url) thumb = rows[0].url
  }

  const priceLabel = isFree
    ? 'Free'
    : `${defaultPrice!.currency} ${Number(defaultPrice!.price).toFixed(2)}`

  return (
    <AppSurface>
      <main className="course-detail-ref">
        {/* ---------- Primary banner ---------- */}
        <section className="_course_details_wrapper">
          <div className="container">
            <div className="row">
              <div className="col-xl-8 col-lg-8 col-md-12 col-sm-12">
                <div className="_course_details_wrap">
                  <div className="_course_details_path">
                    <ul className="_course_details_path_lists">
                      <li className="_course_details_path_list">
                        <Link href="/" className="_course_details_path_list_link _bnr_titl">
                          Home
                          <svg width="6" height="12" viewBox="0 0 6 12" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                            <path d="M0.666687 1.33332L5.33335 5.99999L0.666687 10.6667" stroke="#CAC7C7" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </Link>
                      </li>
                      <li className="_course_details_path_list">
                        <Link href={entityType === 'book' ? '/books' : '/all-products?tab=course'} className="_course_details_path_list_link _bnr_titl">
                          {entityType === 'book' ? 'Book' : 'Course'}
                          <svg width="6" height="12" viewBox="0 0 6 12" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                            <path d="M0.666687 1.33332L5.33335 5.99999L0.666687 10.6667" stroke="#CAC7C7" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </Link>
                      </li>
                      <li className="_course_details_path_list _active_path_det">
                        <a href="#0" className="_course_details_path_list_link _active_path_det _bnr_titl">{productTitle}</a>
                      </li>
                    </ul>
                  </div>

                  <div className="_course_details_heading">
                    <div className="_course_details_heading_til_all">
                      <h1 className="_course_details_heading_title _bnr_titl">{productTitle}</h1>
                    </div>
                    {productShort ? (
                      <p className="_course_details_heading_para _bnr_titl">{productShort}</p>
                    ) : null}
                  </div>

                  <div className="_course_details_rating fgfg">
                    <div className="_course_details_rating_info">
                      <div className="_crseDtls1_bnr_usr_crd d-flex">
                        <div className="_crseDtls1_bnr_usr">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <SmartImage src={DEFAULT_INSTRUCTOR.avatar} className="_crseDtls1_bnr_usr_img" alt="Course instructor profile picture" fallbackClassName="h-12 w-12 rounded-full border-0" />
                        </div>
                        <h2 className="_crseDtls1_bnr_usr_crd_titl _bnr_titl">{authorName}</h2>
                      </div>
                    </div>
                    <div className="_course_details_rating_buttons">
                      <div className="_course_details_rating_button1">
                        <ShareButton />
                      </div>
                    </div>
                  </div>

                  <div className="_course_details_cards_wrap" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- Content + purchase card ---------- */}
        <div className="_course_details_wrapper_all">
          <div className="container">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
              {/* Left: content / curriculum */}
              <div className="_course_details_cnt_tabs_wrap !order-2 lg:!order-1 lg:col-span-3 lg:mt-12">
                <div className="_course_details_cnt_tabs">
                  <ul className="_course_details_cnt_tab">
                    {tabs.map((t) => (
                      <li key={t.id} className="_course_details_cnt_single_tab">
                        <a
                          href={`#${t.id}`}
                          className={`_course_details_cnt_single_tab_link${t.id === activeTab ? ' _active_tab_link' : ''}`}
                        >
                          {t.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>

                {learningList.length ? (
                  <div id="overview" className="_course_details_cnt_tab_wrap">
                    <h3 className="_course_details_cnt_tab_title">What you will learn</h3>
                    <div className="_course_details_cnt_tab_de">
                      <div className="_course_details_cnt_tab_de_l">
                        {learningList.map((item, i) => (
                          <div key={i} className="_course_details_cnt_tab_d">
                            <span>
                              <svg width="1em" height="1em" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                                <path d="M19.514 8.82142L18.15 7.45763C17.8263 7.13389 17.561 6.49413 17.561 6.03533V4.10659C17.561 3.18909 16.8114 2.43956 15.8942 2.43907H13.9647C13.5064 2.43907 12.8659 2.1733 12.5421 1.8498L11.1783 0.486008C10.5303 -0.162003 9.46931 -0.162003 8.8213 0.486008L7.45751 1.85078C7.13348 2.17452 6.49225 2.43956 6.03497 2.43956H4.10622C3.18994 2.43956 2.43944 3.18909 2.43944 4.10659V6.03538C2.43944 6.49237 2.1742 7.13413 1.85041 7.45768L0.486374 8.82147C-0.162125 9.46948 -0.162125 10.5305 0.486374 11.1795L1.85041 12.5433C2.1744 12.8671 2.43944 13.5086 2.43944 13.9656V15.8944C2.43944 16.8109 3.18994 17.5614 4.10622 17.5614H6.03502C6.49328 17.5614 7.13377 17.8267 7.45755 18.1502L8.82135 19.5145C9.46936 20.162 10.5304 20.162 11.1784 19.5145L12.5422 18.1502C12.8662 17.8265 13.5065 17.5614 13.9647 17.5614H15.8942C16.8115 17.5614 17.561 16.8109 17.561 15.8944V13.9656C17.561 13.5066 17.8265 12.8669 18.15 12.5433L19.5141 11.1795C20.1616 10.5305 20.1616 9.46943 19.514 8.82142ZM8.67682 13.7503L4.9995 10.0725L6.17804 8.89418L8.67682 11.3934L13.8219 6.24747L15.0004 7.42581L8.67682 13.7503Z" fill="#35C400" />
                              </svg>
                            </span>
                            <p className="_course_details_cnt_tab_dt">{item}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : null}

                <div id="content" className="_curriculam5_box_info _box1 mt-3">
                  <h3 className="_course_details_cnt_tab_title mb-[16px] border-b border-b-gray-200 pb-[16px]">{entityType === 'book' ? 'Book content' : 'Course content'}</h3>

                  {curriculum.map(({ chapter, lessons }, ci) => (
                    <div key={chapter.id} className="_curriculam5_box_info_area">
                      <details className="_curriculam5_box _curriculam5_box_active" open={ci === 0}>
                        <summary className="_curriculam5_box_inner">
                          <div className="_curriculam5_info">
                            <div className="_curriculam5_info_left">
                              <div className="_curriculam5_info_left_txt_wrap">
                                <p className="_curriculam5_chapter_titl">{ci + 1}. {chapter.title}</p>
                                <span className="_curriculam5_info_left" style={{ width: 'auto', opacity: 0.6, fontSize: 13 }}>
                                  {lessons.length} {lessons.length === 1 ? 'lesson' : 'lessons'}
                                </span>
                              </div>
                            </div>
                            <svg className="_curriculam5_box_top_ic" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M6 9l6 6 6-6" />
                            </svg>
                          </div>
                        </summary>
                        <ul className="_curriculam5_lessons">
                          {lessons.map((l) => (
                            <li key={l.id} className="_curriculam5_lesson">
                              <span className="_curriculam5_lesson_ic"><LessonIcon type={l.lesson_type} /></span>
                              <span className="_curriculam5_lesson_titl">{l.title}</span>
                              {l.is_free ? <span className="_curriculam5_lesson_prev">Preview</span> : null}
                            </li>
                          ))}
                          {!lessons.length ? (
                            <li className="_curriculam5_lesson" style={{ opacity: 0.7 }}>
                              No lessons published yet — the full {entityType === 'book' ? 'book' : 'curriculum'} will appear here once it’s ready.
                            </li>
                          ) : null}
                        </ul>
                      </details>
                    </div>
                  ))}

                  {bundleMembers.length ? (
                    <div className="mt-5 border-t border-gray-200 pt-5">
                      <p className="mb-3 font-heading text-[15px] font-bold">Courses included in this bundle</p>
                      <ul className="m-0 list-none space-y-2 p-0">
                        {bundleMembers.map((m) => (
                          <li key={m.id}>
                            <Link href={`/course-detail/${m.slug}/${m.id}`} className="flex items-center gap-2 text-[14px] text-[#6662ff] no-underline hover:underline">
                              <span aria-hidden="true">→</span>{m.title}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {!curriculum.length && !bundleMembers.length ? (
                    <p className="_curriculam5_info_left" style={{ fontSize: 14, opacity: 0.7 }}>
                      The full {entityType === 'book' ? 'book' : 'curriculum'} is unlocked on enrolment.
                    </p>
                  ) : null}
                </div>

                {hasDescription ? (
                  <div id="description" className="_course_details_cnt_tab_wrap _mar_t30">
                    <h3 className="_course_details_cnt_tab_title">{entityType === 'book' ? 'Book Description' : 'Course Description'}</h3>
                    {/* eslint-disable-next-line react/no-danger */}
                    <div
                      className="course-details-yt-video editor_list_inherit mt-[16px] flex flex-col gap-[12px] border-t border-t-gray-200 pt-[16px] [&>img]:max-w-full"
                      dangerouslySetInnerHTML={{ __html: sanitizeChapterHtml(productDescription) }}
                    />
                  </div>
                ) : null}

                {faqList.length ? (
                  <div id="faq" className="_course_details_cnt_tab_wrap _mar_t30">
                    <h3 className="_course_details_cnt_tab_title">FAQ</h3>
                    <div className="_course_details_cnt_tab_de">
                      <div className="_course_details_cnt_faq">
                        {faqList.map((f, i) => (
                          <details key={i} className="ant-collapse-item site-collapse-custom-panel test">
                            <summary className="ant-collapse-header">{f.question}</summary>
                            <div className="ant-collapse-content">{f.answer}</div>
                          </details>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Right: sticky purchase card */}
              <div className="_course_details_cnt_tabs_r8_wrap show_scrollbar_onHover !order-1 md:max-h-[calc(100dvh-10.25rem)] md:overflow-auto lg:!order-2 lg:col-span-1">
                <div className="_course_details_cnt_tabs_r8_video">
                  <div className="_course_details_cnt_tabs_r8_video_tag _mar_b22">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <SmartImage src={thumb} className="_crseDtls1_cntnt_r8Crd1_bnr_img" alt="Course thumbnail" />
                  </div>
                  {ownership.owned ? (
                    <div className="_course_details_cnt_tabs_r8_video_btns _mar_b14" data-owned="true">
                      <div className="mb-3 flex items-center gap-2 rounded-[8px] border border-[#b7e4cd] bg-[#eaf8f0] px-4 py-3 text-[13px] font-semibold text-[#12805c]">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                        You already have access
                      </div>
                      <Link
                        href={dashboardHref(entityType)}
                        className="_course_details_cnt_tabs_r8_video_buy_btn !block !w-full !text-center no-underline"
                      >
                        Go to Dashboard →
                      </Link>
                      <p className="mt-3 text-center text-[12px] leading-5 text-[#5b6475]">
                        This {entityType} is in your library — no need to enrol, add to cart or pay again.
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="_course_details_cnt_tabs_r8_video_pri _mar_b12">
                        <div className="d-flex align-items-center gap-2">
                          <div>
                            <ul className="_radio_list_ul _crseSbcrptn_ul _course_subscription_ul d-flex">
                              <li className="_pricing_list _bg_gray_200 _fw_600 _active">{priceLabel}</li>
                            </ul>
                          </div>
                        </div>
                      </div>
                      <div className="_course_details_cnt_tabs_r8_video_btns _mar_b14">
                        <div className="_course_details_cnt_tabs_r8_video_card_btn">
                          <CourseBuyButton
                            entityType={entityType}
                            entityId={entityId}
                            isFree={isFree}
                            label="Enroll now"
                          />
                          <CourseAddToCartButton entityType={entityType} entityId={entityId} />
                        </div>
                      </div>
                    </>
                  )}
                  <p className="_course_details_cnt_tabs_r8_video_pri" style={{ fontSize: 12, opacity: 0.6, marginBottom: 0 }}>
                    {totalLessons} {totalLessons === 1 ? 'lesson' : 'lessons'} · {curriculum.length} {curriculum.length === 1 ? 'chapter' : 'chapters'} · lifetime access
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </AppSurface>
  )
}