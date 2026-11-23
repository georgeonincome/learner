import Link from 'next/link'
import { CONTAINER } from '@/lib/layout'
import { getSettings } from '@/lib/settings'
import { BRAND_NAME, BRAND_TAGLINE } from '@/lib/brand'

/**
 * Reference global footer, reproduced from the captured live site:
 *   light contact band (phone / email / WhatsApp) + dark #122637 footer with
 *   brand blurb, social icons, "Explore Link", "Contacts" and the copyright.
 */

function PhoneIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2.1z" />
    </svg>
  )
}

function ClockIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" />
    </svg>
  )
}

function WhatsAppIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.1-1.3A10 10 0 1 0 12 2zm0 18.2a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3a8 8 0 1 1 6.8 3.7zm4.4-6c-.2-.1-1.4-.7-1.6-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.6.1a6.6 6.6 0 0 1-1.9-1.2 7.2 7.2 0 0 1-1.3-1.6c-.1-.2 0-.4.1-.5l.4-.5.2-.3v-.6l-.9-2.1c-.2-.5-.5-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-1 2.2 5.2 5.2 0 0 0 1.1 2.8 11.8 11.8 0 0 0 4.5 4c1.6.6 2.7.7 3.6.5a3 3 0 0 0 2-1.4 2.5 2.5 0 0 0 .2-1.4c-.1-.1-.3-.2-.5-.3z" />
    </svg>
  )
}

const EXPLORE = [
  { label: 'Content Creation School', href: '/content-creation-school' },
  { label: 'CCS', href: '/payforcontentcreationschool' },
  { label: 'Payment Page', href: '/payforcontentcreationschool' },
  { label: 'Groups', href: '/groups' },
  { label: 'Books', href: '/books' },
  { label: 'Book', href: '/books' },
  { label: 'Bundle Page', href: '/freelancer-bundle' },
  { label: 'Bundle Payments', href: '/freelancer-bundle' },
  { label: 'Page', href: '/blog' },
  { label: 'Blog', href: '/blog' },
  { label: 'Our Books on Amazon', href: 'https://www.amazon.com/stores/author/B0C3YVVJKT' },
]

export async function Footer() {
  // Server component: contact details and social links come from platform
  // settings so an administrator can update them without a deployment.
  const settings = await getSettings()
  const siteName = settings.siteName || BRAND_NAME
  const tagline = settings.tagline || BRAND_TAGLINE
  const phone = settings.supportPhone || '+260 777 228827'
  const address = settings.address || 'Woodlands,\nLUSAKA'
  const email = settings.supportEmail || 'info@savvypro.org'
  const whatsapp = settings.whatsapp || '+260 777 22 88 27'
  const waNumber = whatsapp.replace(/[^\d]/g, '') || '260777228827'
  return (
    <footer>
      {/* Contact band */}
      <section className="bg-[#f1f1f1] text-[#212529]">
        <div className={`${CONTAINER} flex flex-col gap-8 py-14 md:flex-row md:items-center md:justify-between`}>
          <div className="flex items-center gap-4">
            <span className="flex h-[62px] w-[62px] shrink-0 items-center justify-center rounded-full border border-[#c9c9d1] text-[#212529]">
              <PhoneIcon />
            </span>
            <div>
              <p className="text-[15px] font-bold">Call us: {phone}</p>
              <p className="mt-1 text-[14px] leading-5 text-[#8b8b93]">{address.split('\n').map((line, i) => <span key={i}>{i ? <br /> : null}{line}</span>)}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="flex h-[62px] w-[62px] shrink-0 items-center justify-center rounded-full border border-[#c9c9d1] text-[#212529]">
              <ClockIcon />
            </span>
            <div>
              <p className="text-[15px] font-bold uppercase">EMAIL</p>
              <p className="mt-1 text-[14px] text-[#8b8b93]">{email}</p>
            </div>
          </div>

          <a
            href={`https://wa.me/${waNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-[6px] border border-[#37455b] px-6 py-4 text-[15px] font-medium text-[#212529] no-underline transition-colors hover:bg-white"
          >
            Chat On WhatsApp
          </a>
        </div>
      </section>

      {/* Dark footer */}
      <section className="bg-[#122637] text-white">
        <div className={`${CONTAINER} py-10`}>
          <div className="flex flex-col gap-8 md:flex-row md:justify-between">
            <div className="md:w-[38%]">
              <h5 className="m-0 text-[17px] font-bold">{siteName}</h5>
              <p className="mt-3 max-w-[430px] text-[14px] leading-6 text-[#d1d5db]">
                {tagline}<br />
                Our flagship program, CONTENT CREATION SCHOOL teaches more than 40 digital skills and tools that are required by businesses in the digital era.
              </p>
              <div className="mt-5 flex items-center gap-3">
                <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="inline-flex h-8 w-8 items-center justify-center rounded bg-[#e1306c] text-white">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg>
                </a>
                <a href={settings.facebook || 'https://web.facebook.com/susanmwendamulongoti'} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#1877f2] text-white">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.3V4.9c-.3 0-1.1-.1-2.1-.1-2.1 0-3.6 1.3-3.6 3.7V11H8.3v3h2.4v7h2.8z" /></svg>
                </a>
                <a href="https://www.youtube.com/" target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="inline-flex h-8 w-8 items-center justify-center rounded bg-[#ff0033] text-white">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4a2.5 2.5 0 0 0-1.8 1.8A26 26 0 0 0 2 12a26 26 0 0 0 1.4 4.8 2.5 2.5 0 0 0 1.8 1.8C6.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-1.4-4.8zM10 15V9l5.2 3z" /></svg>
                </a>
                {settings.linkedin ? (
                  <a href={settings.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="inline-flex h-8 w-8 items-center justify-center rounded bg-[#0a66c2] text-white">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.1c.5-.9 1.8-1.9 3.7-1.9 4 0 4.4 2.6 4.4 6V21h-4v-5.3c0-1.3 0-2.9-1.8-2.9s-2 1.4-2 2.8V21H9z" /></svg>
                  </a>
                ) : null}
                {settings.twitter ? (
                  <a href={settings.twitter} target="_blank" rel="noopener noreferrer" aria-label="X / Twitter" className="inline-flex h-8 w-8 items-center justify-center rounded bg-[#111827] text-white">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-6.4L6.3 22H3.2l7.3-8.4L2.8 2h6.5l4.4 5.9zM17.7 20h1.7L7.7 3.9H5.9z" /></svg>
                  </a>
                ) : null}
              </div>
            </div>

            <div className="md:w-[28%]">
              <h5 className="m-0 text-[17px] font-bold">Explore Link</h5>
              <p className="mt-3 text-[14px] leading-6 text-[#4da3ff]">
                {EXPLORE.map((l, i) => (
                  <span key={l.label + i}>
                    <a href={l.href} className="text-[#4da3ff] no-underline hover:underline">{l.label}</a>
                  </span>
                ))}
              </p>
            </div>

            <div className="md:w-[25%]">
              <h4 className="m-0 text-[17px] font-bold">Contacts</h4>
              <ul className="m-0 mt-3 list-none space-y-3 p-0">
                <li className="flex items-start gap-2 text-[14px] text-[#d1d5db]">
                  <WhatsAppIcon />
                  <span>WhatsApp: {whatsapp}</span>
                </li>
                <li className="flex items-start gap-2 text-[14px] text-[#d1d5db]">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m2 6 10 7 10-7" /></svg>
                  <span>Mail: {email}</span>
                </li>
              </ul>
            </div>
          </div>

          <hr className="my-6 border-[#2b3d54]" />
          <p className="m-0 text-center text-[14px] text-[#d1d5db]">Copyright © 2024 all rights reserved.</p>
        </div>
      </section>
    </footer>
  )
}
