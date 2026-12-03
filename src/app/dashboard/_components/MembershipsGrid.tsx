'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'

export interface MembershipCard {
  id: string
  title: string
  subtitle: string
  badge: string
}

/** Reference "Memberships" — title, search box and the card grid. */
export function MembershipsGrid({ items }: { items: MembershipCard[] }) {
  const [query, setQuery] = useState('')
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? items.filter((m) => m.title.toLowerCase().includes(q)) : items
  }, [items, query])

  return (
    <div className="_stdntPrfl_r8_content">
      <div className="_student_my_courses">
        <div className="ant-row ant-row-space-between _stdntPrfl_tble_top">
          <div className="ant-col">
            <h2 className="_stdntPrfl_tble_titl _titl3 _mar_b22 _student_title_color">Memberships</h2>
          </div>
          <div className="ant-col ant-col-12">
            <input
              type="text"
              className="ant-input _inpt2"
              placeholder="Search membership"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="row">
          {visible.map((m) => (
            <div key={m.id} className="col-12 col-md-6 col-lg-6 col-xl-4">
              <div className="_stdntPrfl_crseCrd">
                <div className="_stdntPrfl_crseCrd_inr">
                  <div className="_stdntPrfl_crseCrd_dtls">
                    <ul className="_stdntPrfl_crseCrd_ul1 flex">
                      <li>
                        <span className="_stdntPrfl_crseCrd_li1_green">{m.badge}</span>
                      </li>
                    </ul>
                    <h3 className="_stdntPrfl_crseCrd_titl _mar_t16 _titl3">{m.title}</h3>
                    <p className="_stdntPrfl_tble_txt1 _mar_t16">{m.subtitle}</p>
                  </div>
                  <div className="_stdntPrfl_crseCrd_btm flex justify-center">
                    <Link href="/membership" className="ant-btn ant-btn-default _btn2 flex items-center justify-center no-underline">
                      <span>View tiers</span>
                    </Link>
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