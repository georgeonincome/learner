import { SmartImage } from '@/components/site/SmartImage'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowRight } from 'lucide-react'
import { getCurrentUserId, getSessionUser } from '@/lib/session'
import { listEnrollments, listProgress } from '@/lib/learning'
import { getCourse, getCurriculum, getBook } from '@/lib/content'
import { listCertificates } from '@/lib/certificates'
import { query } from '@/lib/turso'
import { DashboardShell } from './_components/DashboardShell'
import { STAT_ICONS } from './_components/stat-icons'
import { courseRoadmap, courseStart } from './_components/reference-images'

export const dynamic = 'force-dynamic'

export const metadata = { title: 'Dashboard' }

/** Student home — 1:1 with the captured reference dashboard. */
export default async function DashboardPage() {
  const uid = await getCurrentUserId()
  if (!uid) redirect('/signin?callbackUrl=/dashboard')

  const session = await getSessionUser()
  const [enrollments, progressRows, memberships, groups, certificates, bookGrants] = await Promise.all([
    listEnrollments(uid),
    listProgress(uid),
    query<{ id: string }>('SELECT id FROM memberships WHERE auth_user_id = ? AND status = ?', [uid, 'active']).catch(() => []),
    query<{ id: string }>('SELECT id FROM community_posts WHERE author_name = ?', [session?.name ?? '']).catch(() => []),
    listCertificates(uid).catch(() => []),
    query<{ entity_id: string }>("SELECT entity_id FROM access_grants WHERE auth_user_id = ? AND entity_type = 'book' ORDER BY created_at DESC LIMIT 6", [uid]).catch(() => []),
  ])

  const courses = await Promise.all(enrollments.map(async (enrollment) => {
    const course = await getCourse(enrollment.course_id)
    if (!course) return null
    const curriculum = await getCurriculum(course.id)
    const lessonIds = curriculum.flatMap((c) => c.lessons.map((l) => String(l.id)))
    const done = lessonIds.filter((id) => progressRows.some((r) => r.lesson_id === id && r.completed === 1)).length
    const percent = lessonIds.length ? Math.round((done / lessonIds.length) * 100) : 0
    const firstIncomplete = curriculum.flatMap((c) => c.lessons).find((l) => !progressRows.some((r) => r.lesson_id === String(l.id) && r.completed === 1))
    const roadmap = /roadmap|infoprenuer|infopreneur/i.test(course.title + ' ' + course.slug)
    return {
      id: course.id,
      title: course.title,
      cover: roadmap ? courseRoadmap : courseStart,
      percent,
      watchHref: firstIncomplete
        ? `/student/courses/${course.id}/watch/${firstIncomplete.id}`
        : `/dashboard/course/${course.id}`,
    }
  }))
  const activeCourses = courses.filter(Boolean) as NonNullable<typeof courses[number]>[]

  // Communities the user can see (reference shows the captured public spaces).
  const spaces = await query<{ id: string; name: string; slug: string; member_count: number; post_count: number | null }>(
    "SELECT id, name, slug, member_count, post_count FROM community_spaces WHERE status = 'published' ORDER BY id LIMIT 6",
  ).catch(() => [])

  const stats = [
    { key: 'course', label: 'Courses', value: enrollments.length, sub: `(${activeCourses.length} individual courses)`, href: '/dashboard/courses' },
    { key: 'community', label: 'Communities', value: memberships.length, sub: '', href: '/dashboard/community' },
    { key: 'group', label: 'Group', value: groups.length, sub: '', href: '/community' },
  ]

  return (
    <DashboardShell active="Dashboard" contentClassName="p-7">
      <div className="ezy_std_db_summery _box1 _pad_l24 _pad_r24 _pad_t24 _pad_b4 _bg_white">
        <div className="row">
          {stats.map(({ key, label, value, sub, href }) => (
            <div key={key} className={`col-12 col-md-4 col-xl-4 student-db-overview-${key}-card`}>
              <div className="_stdntDsbrd_crd1 _h_100 _pad_b24">
                <Link
                  href={href}
                  aria-label={`${label}: ${value}. Open ${label}`}
                  className="_stdntDsbrd_crd1_inr h-100 flex h-full cursor-pointer flex-col items-center justify-center rounded-md px-5 py-6 no-underline lg:py-10"
                >
                  <span
                    aria-hidden="true"
                    className="_stdntDsbrd_crd1_crcl _dis_flex_all flex-column _b_radious50 _stdntDsbrd_crd1_crcl3 student-db-overview-icon h-20 w-20"
                    dangerouslySetInnerHTML={{ __html: STAT_ICONS[key] ?? '' }}
                  />
                  <h2 className="_titl1 !mt-4 lg:mt-6">{value}</h2>
                  <p className="_word_break_word _font_size18 !mt-2 text-center">
                    {label}
                    {sub ? <><br /><span className="text-gray-500">{sub}</span></> : null}
                  </p>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Ongoing courses */}
      <div className="_stdntDsbrd_crd_itm ezy_std_ongoing_courses _mar_t30">
        <div className="_stdntDsbrd_crd_itm_top _dis_flex justify-content-between align-items-center">
          <h2 className="_titl2">Ongoing courses</h2>
          <Link href="/dashboard/courses" className="_stdntDsbrd_crd_itm_link _cursor_pointer _text_primary _transition3 no-underline">
            View all <span className="_mar_l10"><ArrowRight size={14} /></span>
          </Link>
        </div>
        <div className="_stdntPrfl_crseCrd_sldr_all _mar_t20">
          <div className="ant-carousel">
            <div className="slick-slider slick-initialized">
              <div className="slick-list">
                <div className="slick-track row">
                  {activeCourses.map((course) => (
                    <div key={course.id} className="slick-slide col-12 col-md-6 col-xl-4">
                      <div>
                        <div className="_stdntPrfl_crseCrd_sldr">
                          <div className="_stdntPrfl_crseCrd">
                            <div className="_stdntPrfl_crseCrd_inr">
                              <div className="_stdntPrfl_crseCrd_pic">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <SmartImage src={course.cover ?? ''} alt="" className="_stdntPrfl_crseCrd_img" fallbackClassName="h-28 w-full" />
                              </div>
                              <div className="_stdntPrfl_crseCrd_dtls">
                                <ul className="_stdntPrfl_crseCrd_ul1 flex">
                                  <li className="_stdntPrfl_crseCrd_li1_green">Lifetime</li>
                                </ul>
                                <Link href={course.watchHref} className="_stdntPrfl_crseCrd_titl _mar_t16 _titl3 _2text_overflow no-underline">
                                  {course.title}
                                </Link>
                                <div className="_stdntPrfl_crseCrd_prcntg _mar_t16">
                                  <span className="_stdntPrfl_crseCrd_prcntg_line sys-primary-bg" style={{ width: `${course.percent}%` }} />
                                </div>
                              </div>
                              <div className="_stdntPrfl_crseCrd_btm flex flex-col items-center justify-normal gap-[8px]">
                                <Link href={course.watchHref} className="ant-btn ant-btn-default _btn2 h-10 no-underline">
                                  <span>Watch</span>
                                </Link>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {!activeCourses.length ? (
                    <div className="p-6 text-[14px] text-[#5b6475]">
                      No courses in progress yet. <Link href="/courses" className="text-[var(--color-primary)] no-underline">Browse courses →</Link>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Communities */}
      <div className="_stdntDsbrd_crd_itm ezy_std_communities _mar_t20">
        <div className="_stdntDsbrd_crd_itm_top _dis_flex justify-content-between align-items-center">
          <h2 className="_titl2">Communities</h2>
          <Link href="/community" className="_stdntDsbrd_crd_itm_link _cursor_pointer _text_primary _transition3 no-underline">
            View all <span className="_mar_l10"><ArrowRight size={14} /></span>
          </Link>
        </div>
        <div className="_stdntPrfl_crseCrd_sldr_all _mar_t20">
          <div className="ant-carousel">
            <div className="slick-slider slick-initialized">
              <div className="slick-list">
                <div className="slick-track row">
                  {spaces.map((s) => (
                    <div key={s.id} className="slick-slide col-12 col-md-6 col-xl-4">
                      <div>
                        <div className="_stdntPrfl_crseCrd_sldr">
                          <div className="_stdntPrfl_crseCrd">
                            <div className="_stdntPrfl_crseCrd_inr _position_relative">
                              <div className="_stdntPrfl_crseCrd_pic">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <SmartImage src={courseStart ?? ''} alt="" className="_stdntPrfl_crseCrd_img" fallbackClassName="h-28 w-full" />
                              </div>
                              <div className="_stdntPrfl_crseCrd_dtls">
                                <ul className="_stdntPrfl_crseCrd_ul1 _mar_b8 flex">
                                  <li className="_stdntPrfl_crseCrd_li1_green">Lifetime</li>
                                </ul>
                                <ul className="_stdntPrfl_crseCrd_ul1 flex">
                                  <li className="_stdntPrfl_crseCrd_li1">{s.post_count ?? 0} Posts</li>
                                  <li className="_stdntPrfl_crseCrd_li1">{s.member_count} Members</li>
                                </ul>
                                <Link href={`/community/${s.slug || s.id}/`} className="_stdntPrfl_crseCrd_titl _mar_t16 _titl3 _2text_overflow no-underline">
                                  {s.name}
                                </Link>
                              </div>
                              <div className="_stdntPrfl_crseCrd_btm flex justify-center">
                                <Link href={`/community/${s.slug || s.id}/`} className="ant-btn ant-btn-default _btn2 flex items-center justify-center no-underline">
                                  <span className="flex items-center justify-center">View Community</span>
                                </Link>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  )
}