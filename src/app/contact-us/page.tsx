import type { Metadata } from 'next'
import { PublicShell } from '@/components/site/PublicShell'
import { pageMeta } from '@/lib/page-metadata'
import { getSettings } from '@/lib/settings'
import { LandingHero, LandingSection, SectionIntro, CtaBand } from '@/components/site/PageKit'
import { ContactForm } from '@/components/site/ContactForm'

export const revalidate = 3600
export async function generateMetadata(): Promise<Metadata> {
  return pageMeta('contact-us')
}

function Icon({ name }: { name: 'phone' | 'mail' | 'pin' | 'chat' }) {
  const common = { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true }
  if (name === 'phone') return <svg {...common}><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2.1z" /></svg>
  if (name === 'mail') return <svg {...common}><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m2 7 10 6 10-6" /></svg>
  if (name === 'pin') return <svg {...common}><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z" /><circle cx="12" cy="10" r="3" /></svg>
  return <svg {...common}><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9 9 0 0 1-3.9-.9L3 21l1.9-5.1A8.4 8.4 0 0 1 12 3a8.4 8.4 0 0 1 9 8.5z" /></svg>
}

export default async function ContactUsPage() {
  const settings = await getSettings()
  const phone = settings.supportPhone || '+260 777 228827'
  const email = settings.supportEmail || 'info@savvypro.org'
  const address = settings.address || 'Woodlands,\nLUSAKA'
  const whatsapp = settings.whatsapp || '+260 777 22 88 27'
  const waNumber = whatsapp.replace(/[^\d]/g, '') || '260777228827'
  const waLink = `https://wa.me/${waNumber}`

  const details = [
    { icon: 'phone' as const, label: 'Call us', value: phone, hint: 'Mon–Fri, business hours' },
    { icon: 'mail' as const, label: 'Email us', value: email, hint: 'We reply as soon as we can' },
    { icon: 'pin' as const, label: 'Visit us', value: address.replace('\n', ', '), hint: 'Lusaka, Zambia' },
    { icon: 'chat' as const, label: 'WhatsApp', value: whatsapp, hint: 'Fastest way to reach us' },
  ]

  return (
    <PublicShell page="contact-us">
      <LandingHero
        eyebrow="Contact Us"
        title={<>Questions? <span className="text-[#00a3ff]">We’re here</span><span className="text-[#ff007a]">.</span></>}
        description="Questions about a course, a book or your account? Reach the SavvyPro team below and we’ll help you find your way forward."
        ctas={[
          { label: 'Chat On WhatsApp', href: waLink, variant: 'pink' },
          { label: 'Student Login', href: '/signin', variant: 'outline' },
        ]}
      />

      <LandingSection>
        <SectionIntro eyebrow="Reach us" title="How can we help?" description="Pick whatever is easiest for you — we read every message." />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {details.map((d) => (
            <div key={d.label} className="rounded-[12px] border border-[var(--color-border)] bg-white p-6 shadow-[0_4px_20px_rgba(16,27,47,0.05)]">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#e6f1fb] text-[#0077b6]"><Icon name={d.icon} /></span>
              <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#6662ff]">{d.label}</p>
              <p className="mt-2 font-heading text-[15px] font-semibold leading-6 text-[var(--color-text-on-light)]">{d.value}</p>
              <p className="mt-1 text-[12px] text-[#8b8b93]">{d.hint}</p>
            </div>
          ))}
        </div>
      </LandingSection>

      <LandingSection tone="gray">
        <SectionIntro eyebrow="Send a message" title="Write to us" description="Tell us what you need and we’ll get back to you." center />
        <div className="mx-auto max-w-2xl rounded-[12px] border border-[var(--color-border)] bg-white p-7 shadow-[0_4px_20px_rgba(16,27,47,0.05)]">
          <ContactForm page="/contact-us" />
        </div>
      </LandingSection>

      <CtaBand
        title="Need a faster answer?"
        description="Chat with the team on WhatsApp — we’re ready to help."
        ctas={[
          { label: 'Chat On WhatsApp', href: waLink, variant: 'dark' },
          { label: 'Browse Courses', href: '/courses', variant: 'outline' },
        ]}
      />
    </PublicShell>
  )
}
