import Link from 'next/link'

/**
 * Native call-to-action used on migrated marketing pages where the reference
 * embedded a sign-in / sign-up / checkout control. Every instance resolves to
 * a real route — no inert buttons.
 */
export function SiteAuthPrompt({ mode }: { mode: 'signin' | 'signup' | 'browse' | 'appointment' }) {
  const config = {
    signin: { label: 'Sign in', href: '/signin', note: 'Already have an account? Continue to your dashboard.' },
    signup: { label: 'Create your account', href: '/signup', note: 'Join SavvyPro to start learning.' },
    browse: { label: 'Browse courses', href: '/courses', note: 'Explore courses and books to get started.' },
    appointment: { label: 'Book an appointment', href: '/appointment', note: 'Talk to our team about your next step.' },
  }[mode]

  return (
    <div className="rounded-[10px] bg-[#101b2f] p-6 text-white">
      <p className="text-sm text-[#d1d5db]">{config.note}</p>
      <Link
        href={config.href}
        className="mt-4 inline-flex rounded-[5px] bg-[#00a3ff] px-6 py-3 text-sm font-semibold text-[#101b2f] no-underline transition-colors hover:bg-white"
      >
        {config.label}
      </Link>
    </div>
  )
}
