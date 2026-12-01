import Link from 'next/link'
import type { Metadata } from 'next'
import { PublicShell } from '@/components/site/PublicShell'
import { CONTAINER } from '@/lib/layout'
import { pageMeta } from '@/lib/page-metadata'
import { getSettings } from '@/lib/settings'

export const revalidate = 3600
export async function generateMetadata(): Promise<Metadata> {
  return pageMeta('about-us')
}

/** Native About page — the captured reference carries the page title and the
 *  brand statement that also appears in the global footer; no invented sections. */
export default async function AboutUsPage() {
  const settings = await getSettings()
  return (
    <PublicShell page="about-us">
      <section className="bg-white py-16 md:py-[100px]">
        <div className={`${CONTAINER} max-w-3xl`}>
          <h1 className="font-hero text-[30px] font-bold text-[var(--color-text-on-light)] md:text-[50px]">About Us</h1>
          <p className="mt-6 text-base leading-8 text-[#5b6475] md:text-lg">
            Digital tools and training for modern businesses to thrive. Our flagship program,
            CONTENT CREATION SCHOOL teaches more than 40 digital skills and tools that are
            required by businesses in the digital era.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/courses" className="rounded-[5px] bg-[#00a3ff] px-5 py-2.5 text-sm font-semibold text-[#151515] no-underline">Explore courses</Link>
            <Link href="/contact-us" className="rounded-[5px] border border-[#64748b] px-5 py-2.5 text-sm font-semibold text-[var(--color-text-on-light)] no-underline">Contact us</Link>
          </div>
        </div>
      </section>
    </PublicShell>
  )
}
