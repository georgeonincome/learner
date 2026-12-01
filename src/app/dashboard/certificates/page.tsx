import Link from 'next/link'
import { getVerifiedUserId } from '@/lib/session'
import { listCertificates } from '@/lib/certificates'
import { DashboardShell } from '../_components/DashboardShell'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'My Certificates — SavvyPro',
  description: 'Download verified certificates for courses you have completed.',
}

/** Real certificates only — a demo list would be a forgery vector (audit C13). */
export default async function CertificatesPage() {
  const uid = await getVerifiedUserId()
  const certificates = uid ? await listCertificates(uid) : []

  return (
    <DashboardShell active="Certificates" contentClassName="px-7 py-7">
      <h1 className="mb-6 text-[22px] font-bold leading-[1.3] text-[#111]">My Certificates</h1>

      <div className="overflow-hidden rounded-[6px] border border-[#ececef]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-[14px] text-[var(--color-text-on-light)]">
            <thead className="bg-[#f8f8fa] text-[#4b5563]">
              <tr>
                {['ID', 'Course', 'Enrolled Date', 'Completion Date', 'Action', 'Social Share'].map((h) => (
                  <th key={h} scope="col" className="border-b border-r border-[#ececef] px-4 py-3 font-normal last:border-r-0">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {certificates.map((cert) => (
                <tr key={cert.id} className="border-b border-[#ececef] last:border-b-0">
                  <td className="border-r border-[#ececef] px-4 py-3 align-top text-[12px]">{cert.id}</td>
                  <td className="border-r border-[#ececef] px-4 py-3 align-top">{cert.course_title || `Course #${cert.course_id}`}</td>
                  <td className="border-r border-[#ececef] px-4 py-3 align-top">—</td>
                  <td className="border-r border-[#ececef] px-4 py-3 align-top">
                    {cert.issued_at ? new Date(cert.issued_at).toLocaleDateString() : '—'}
                  </td>
                  <td className="border-r border-[#ececef] px-4 py-3 align-top">
                    <Link className="mr-2 text-[#6662ff] no-underline hover:underline" href={`/api/certificates/download?slug=${encodeURIComponent(cert.slug)}`}>Download</Link>
                    <Link className="text-[#6662ff] no-underline hover:underline" href={`/certificate/${cert.slug}`}>Verify</Link>
                  </td>
                  <td className="px-4 py-3 align-top text-[#9ca3af]">—</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {certificates.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-[#b7bdc8]">
            <svg width="72" height="72" viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" strokeWidth="1">
              <path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5v-9Z" />
              <path d="m3 7.5 9 4.5 9-4.5M12 12v9" />
            </svg>
            <p className="mt-4 text-[14px]">No Data</p>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#ececef] bg-[#f8f8fa] px-5 py-4">
          <span className="text-[12px] text-[#4b5563]">0-{certificates.length} of {certificates.length} table</span>
          <button type="button" disabled aria-label="Previous page" className="flex h-[32px] w-[32px] items-center justify-center rounded-[5px] border border-[#d9d9e0] bg-white text-[#9ca3af]">‹</button>
          <button type="button" aria-current="page" className="h-[32px] w-[32px] rounded-[5px] border border-[#d9d9e0] bg-white text-[13px] text-[var(--color-text-on-light)]">1</button>
          <button type="button" disabled aria-label="Next page" className="flex h-[32px] w-[32px] items-center justify-center rounded-[5px] border border-[#d9d9e0] bg-white text-[#9ca3af]">›</button>
        </div>
      </div>
    </DashboardShell>
  )
}
