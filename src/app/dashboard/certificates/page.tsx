import Link from 'next/link'
import { getVerifiedUserId } from '@/lib/session'
import { listCertificates } from '@/lib/certificates'
import { DashboardShell } from '../_components/DashboardShell'
import { ShareCertificate } from './ShareCertificate'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'My Certificates',
  description: 'Download verified certificates for courses you have completed.',
}

/** Real certificates only — a demo list would be a forgery vector (audit C13). */
export default async function CertificatesPage() {
  const uid = await getVerifiedUserId()
  const certificates = uid ? await listCertificates(uid) : []

  return (
    <DashboardShell active="Certificates" contentClassName="p-7">
      <div className="_stdntPrfl_r8_content _mar_t20">
        <h3 className="_stdntPrfl_tble_titl _titl3 _mar_b20">My Certificates</h3>

        <div className="ant-table-wrapper">
          <div className="ant-spin-nested-loading">
            <div className="ant-spin-container">
              <div className={`ant-table ${certificates.length === 0 ? 'ant-table-empty' : ''}`}>
                <div className="ant-table-container">
                  <div className="ant-table-content">
                    <table className="w-full min-w-[720px] border-collapse text-left text-[14px]">
                      <colgroup>
                        <col style={{ width: 80 }} />
                        <col />
                        <col style={{ width: 160 }} />
                        <col style={{ width: 160 }} />
                        <col style={{ width: 160 }} />
                        <col style={{ width: 140 }} />
                      </colgroup>
                      <thead className="ant-table-thead">
                        <tr>
                          {['ID', 'Course', 'Enrolled Date', 'Completion Date', 'Action', 'Social Share'].map((h) => (
                            <th key={h} scope="col" className="ant-table-cell border-b border-r border-[#ececef] bg-[#f8f8fa] px-4 py-3 font-normal last:border-r-0">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="ant-table-tbody">
                        {certificates.map((cert) => (
                          <tr key={cert.id} className="border-b border-[#ececef] last:border-b-0">
                            <td className="ant-table-cell border-r border-[#ececef] px-4 py-3 align-top text-[12px]">{cert.id}</td>
                            <td className="ant-table-cell border-r border-[#ececef] px-4 py-3 align-top">{cert.course_title || `Course #${cert.course_id}`}</td>
                            <td className="ant-table-cell border-r border-[#ececef] px-4 py-3 align-top">—</td>
                            <td className="ant-table-cell border-r border-[#ececef] px-4 py-3 align-top">
                              {cert.issued_at ? new Date(cert.issued_at).toLocaleDateString() : '—'}
                            </td>
                            <td className="ant-table-cell border-r border-[#ececef] px-4 py-3 align-top">
                              <Link className="mr-2 text-[#6662ff] no-underline hover:underline" href={`/api/certificates/download?slug=${encodeURIComponent(cert.slug)}`}>Download</Link>
                              <Link className="text-[#6662ff] no-underline hover:underline" href={`/certificate/${cert.slug}`}>Verify</Link>
                            </td>
                            <td className="ant-table-cell px-4 py-3 align-top">
                              <ShareCertificate slug={cert.slug} title={cert.course_title || `Course #${cert.course_id}`} />
                            </td>
                          </tr>
                        ))}
                        {certificates.length === 0 ? (
                          <tr className="ant-table-placeholder">
                            <td className="ant-table-cell" colSpan={6}>
                              <div className="ant-empty ant-empty-normal">
                                <div className="ant-empty-image">
                                  <svg className="ant-empty-img-simple" width="64" height="41" viewBox="0 0 64 41" fill="none" aria-hidden="true">
                                    <ellipse className="ant-empty-img-simple-ellipse" cx="32" cy="33" rx="32" ry="8" fill="#f5f5f7" />
                                    <g className="ant-empty-img-simple-g" fill="#fff" stroke="currentColor">
                                      <path d="M20 20v-6a6 6 0 0 1 12 0v6" />
                                      <path d="M14 20h24v14H14z" />
                                    </g>
                                  </svg>
                                </div>
                                <div className="ant-empty-description">No Data</div>
                              </div>
                            </td>
                          </tr>
                        ) : null}
                      </tbody>
                    </table>
                  </div>
                </div>
                <div className="ant-table-footer">
                  <div className="d-flex justify-content-center">
                    <ul className="ant-pagination" unselectable="off">
                      <li className="ant-pagination-total-text">0-{certificates.length} of {certificates.length} table</li>
                      <li title="Previous Page" className="ant-pagination-prev ant-pagination-disabled" aria-disabled="true">
                        <button aria-label="Previous page" className="ant-pagination-item-link" type="button" tabIndex={-1} disabled>
                          <span role="img" aria-label="left" className="anticon anticon-left">‹</span>
                        </button>
                      </li>
                      <li title="1" className="ant-pagination-item ant-pagination-item-1 ant-pagination-item-active" tabIndex={0}>
                        <a rel="nofollow">1</a>
                      </li>
                      <li title="Next Page" className="ant-pagination-next ant-pagination-disabled" aria-disabled="true">
                        <button aria-label="Next page" className="ant-pagination-item-link" type="button" tabIndex={-1} disabled>
                          <span role="img" aria-label="right" className="anticon anticon-right">›</span>
                        </button>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  )
}