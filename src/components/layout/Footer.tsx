import Link from 'next/link'
import { CONTAINER } from '@/lib/layout'
import { getSettings } from '@/lib/settings'
import { BRAND_NAME } from '@/lib/brand'

/**
 * The single global footer captured from the reference site (builder root
 * `32766ef1…`): dark var(--color-bg-surface) panel with brand blurb, Explore Link, Contacts and
 * copyright. The light "Call us / EMAIL / Chat on WhatsApp" band is NOT global —
 * it appears only on /contact-us and is implemented on that page.
 */

function WhatsAppIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.1-1.3A10 10 0 1 0 12 2zm0 18.2a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3a8 8 0 1 1 6.8 3.7zm4.4-6c-.2-.1-1.4-.7-1.6-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.6.1a6.6 6.6 0 0 1-1.9-1.2 7.2 7.2 0 0 1-1.3-1.6c-.1-.2 0-.4.1-.5l.4-.5.2-.3v-.6l-.9-2.1c-.2-.5-.5-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-1 2.2 5.2 5.2 0 0 0 1.1 2.8 11.8 11.8 0 0 0 4.5 4c1.6.6 2.7.7 3.6.5a3 3 0 0 0 2-1.4 2.5 2.5 0 0 0 .2-1.4c-.1-.1-.3-.2-.5-.3z" />
    </svg>
  )
}

const EXPLORE = [
  { label: 'Content Creation School', href: '/content-creation-school' },
  { label: 'CCS Payment Page', href: '/payforcontentcreationschool' },
  { label: 'Groups', href: '/groups' },
  { label: 'Books', href: '/books' },
  { label: 'Book Bundle Page', href: '/freelancer-bundle' },
  { label: 'Bundle Payments Page', href: '/freelancer-bundle' },
  { label: 'Blog', href: '/blog' },
  { label: 'Our Books on Amazon', href: 'https://www.amazon.com/stores/author/B0C3YVVJKT' },
]

export async function Footer() {
  const settings = await getSettings()
  const siteName = settings.siteName || BRAND_NAME
  const whatsapp = settings.whatsapp || '+260 777 22 88 27'
  const email = settings.supportEmail || 'info@savvypro.org'

  return (
    <footer className="bg-[var(--color-bg-surface)] text-white">
      <div className={`${CONTAINER} py-10`}>
        <div className="flex flex-col gap-8 md:flex-row md:justify-between">
          <div className="md:w-[38%]">
            <h5 className="m-0 text-[17px] font-bold">{siteName}</h5>
            <p className="mt-3 max-w-[430px] text-[14px] leading-6 text-[var(--color-text-secondary)]">
              Digital tools and training for modern businesses to thrive. Our flagship program,
              CONTENT CREATION SCHOOL teaches more than 40 digital skills and tools that are
              required by businesses in the digital era.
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
            </div>
          </div>

          <div className="md:w-[28%]">
            <h5 className="m-0 text-[17px] font-bold">Explore Link</h5>
            <ul className="m-0 mt-3 list-none space-y-3 p-0">
              {EXPLORE.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-[15px] leading-[1.2] text-[var(--color-text-muted)] no-underline hover:text-white">{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:w-[25%]">
            <h4 className="m-0 text-[17px] font-bold">Contacts</h4>
            <ul className="m-0 mt-3 list-none space-y-3 p-0">
              <li className="flex items-start gap-2 text-[14px] text-[var(--color-text-secondary)]">
                <WhatsAppIcon /><span>WhatsApp: {whatsapp}</span>
              </li>
              <li className="flex items-start gap-2 text-[14px] text-[var(--color-text-secondary)]">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m2 6 10 7 10-7" /></svg>
                <span>Mail: {email}</span>
              </li>
            </ul>
          </div>
        </div>

        <hr className="my-6 border-[var(--color-bg-surface)]" />
        <p className="m-0 text-center text-[14px] text-[var(--color-text-secondary)]">Copyright © 2024 all rights reserved.</p>
      </div>
    </footer>
  )
}
