'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'

export interface MyCourseCard {
  id: number
  title: string
  cover: string
  percent: number
  watchHref: string
  bundle?: boolean
  bundleCount?: number
  bundleHref?: string
}

/** Reference "My Courses" — title, search box and the course-card grid. */
export function CoursesGrid({ cards }: { cards: MyCourseCard[] }) {
  const [query, setQuery] = useState('')
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? cards.filter((c) => c.title.toLowerCase().includes(q)) : cards
  }, [cards, query])

  return (
    <div className="_stdntPrfl_r8_content">
      <div className="_student_my_courses">
        <div className="ant-row ant-row-space-between _stdntPrfl_tble_top">
          <div className="ant-col">
            <h2 className="_stdntPrfl_tble_titl _titl3 _mar_b22 _student_title_color">My Courses</h2>
          </div>
          <div className="ant-col ant-col-12">
            <input
              type="text"
              className="ant-input _inpt2"
              placeholder="Search courses"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="row">
          {visible.map((card) => (
            <div key={card.id} className="col-12 col-md-6 col-lg-6 col-xl-4">
              <div className="_stdntPrfl_crseCrd" aria-label={card.bundle ? 'Bundle Course Card' : undefined}>
                <div className={card.bundle ? 'rounded-md border !border-ezy-gray-300 !border-b-ezy-gray-100 !border-r-ezy-gray-100 !p-1 !pb-0 !pr-0' : undefined}>
                  <div className="_stdntPrfl_crseCrd_inr">
                    <div className="_stdntPrfl_crseCrd_pic">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={card.cover} alt="" className="_stdntPrfl_crseCrd_img" />
                    </div>
                    <div className="_stdntPrfl_crseCrd_dtls">
                      <ul className="_stdntPrfl_crseCrd_ul1 flex">
                        {card.bundle ? <li className="_stdntPrfl_crseCrd_li1">{card.bundleCount} Courses</li> : null}
                        <li className="_stdntPrfl_crseCrd_li1_green">Lifetime</li>
                      </ul>
                      <Link
                        href={card.bundle ? card.bundleHref! : card.watchHref}
                        className="_stdntPrfl_crseCrd_titl _mar_t16 _titl3 _2text_overflow no-underline"
                      >
                        {card.title}
                      </Link>
                      {card.bundle ? null : (
                        <div className="_stdntPrfl_crseCrd_prcntg _mar_t16">
                          <span className="_stdntPrfl_crseCrd_prcntg_line sys-primary-bg" style={{ width: `${card.percent}%` }} />
                        </div>
                      )}
                    </div>
                    <div className={card.bundle ? '_stdntPrfl_crseCrd_btm flex flex-col gap-[8px] px-3' : '_stdntPrfl_crseCrd_btm flex flex-col items-center justify-normal gap-[8px]'}>
                      <Link
                        href={card.bundle ? card.bundleHref! : card.watchHref}
                        className="ant-btn ant-btn-default _btn2 h-10 no-underline"
                      >
                        <span>{card.bundle ? 'View Bundle' : 'Watch'}</span>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
          {!visible.length ? (
            <div className="col-12">
              <p className="_stdntPrfl_tble_txt1">No data found</p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}