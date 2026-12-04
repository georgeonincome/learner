import type { Metadata } from 'next'
import { PublicShell } from '@/components/site/PublicShell'
import { CONTAINER } from '@/lib/layout'
import { pageMeta } from '@/lib/page-metadata'
import { getSettings } from '@/lib/settings'

export const revalidate = 3600
export async function generateMetadata(): Promise<Metadata> {
  return pageMeta('contact-us')
}

function PhoneIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2.1z" />
    </svg>
  )
}
function ClockIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" />
    </svg>
  )
}

/** Native Contact page. The light contact band below is the one captured on
 *  /contact-us (it is not part of the global footer). */
export default async function ContactUsPage() {
  const settings = await getSettings()
  const phone = settings.supportPhone || '+260 777 228827'
  const email = settings.supportEmail || 'info@savvypro.org'
  const address = settings.address || 'Woodlands,\nLUSAKA'
  const whatsapp = settings.whatsapp || '+260 777 22 88 27'
  const waNumber = whatsapp.replace(/[^\d]/g, '') || '260777228827'

  return (
    <PublicShell page="contact-us" mainClassName="landing-ref">
      <section className="bg-white py-12 md:py-16">
        <div className={CONTAINER}>
          <h1 className="font-hero text-[19px] font-bold text-[var(--color-text-on-light)]">Contact Us</h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[#5b6475] md:text-base">
            Questions about a course, a book or your account? Reach the SavvyPro team below.
          </p>
        </div>
      </section>

      <section className="bg-[var(--color-border)] text-[var(--color-text-on-light)]">
        <div className={`${CONTAINER} flex flex-col gap-8 py-14 md:flex-row md:items-center md:justify-between`}>
          <div className="flex items-center gap-4">
            <span className="flex h-[62px] w-[62px] shrink-0 items-center justify-center rounded-full border border-[#c9c9d1]"><PhoneIcon /></span>
            <div>
              <p className="text-[15px] font-bold">Call us: {phone}</p>
              <p className="mt-1 text-[14px] leading-5 text-[#8b8b93]">
                {address.split('\n').map((line, i) => <span key={i}>{i ? <br /> : null}{line}</span>)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex h-[62px] w-[62px] shrink-0 items-center justify-center rounded-full border border-[#c9c9d1]"><ClockIcon /></span>
            <div>
              <p className="text-[15px] font-bold uppercase">EMAIL</p>
              <p className="mt-1 text-[14px] text-[#8b8b93]">{email}</p>
            </div>
          </div>
          <a
            href={`https://wa.me/${waNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-[6px] border border-[#37455b] px-6 py-4 text-[15px] font-medium text-[var(--color-text-on-light)] no-underline transition-colors hover:bg-white"
          >
            Chat On WhatsApp
          </a>
        </div>
      </section>
    </PublicShell>
  )
}
