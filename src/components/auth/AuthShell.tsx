import type { ReactNode } from 'react'

/**
 * Auth surface (reference screenshot 032910): a white, softly-shadowed card
 * centred just below the global header. The heading and the form live in the
 * same card so there is exactly one "Welcome Back" title on the page.
 */
export function AuthShell({
  title,
  children,
  variant = 'signin',
}: {
  title: string
  children: ReactNode
  variant?: 'signin' | 'signup'
}) {
  const headingColor = variant === 'signup' ? 'text-[#1B164F]' : 'text-[#323362]'
  return (
    <section className="flex min-h-[calc(100vh-75px)] justify-center bg-white px-4 pb-16 pt-[100px]">
      <div className="h-fit w-full max-w-[475px] rounded-[10px] bg-white px-6 pb-8 pt-6 shadow-[0_2px_14px_rgba(16,27,47,0.09)] ring-1 ring-black/[0.02]">
        <h1 className={`mb-6 text-left text-[30px] font-bold leading-[1.2] ${headingColor}`}>
          {title}
        </h1>
        {children}
      </div>
    </section>
  )
}
