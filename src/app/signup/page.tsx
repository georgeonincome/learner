import { pageMeta } from '@/lib/page-metadata'
import { PublicShell } from '@/components/site/PublicShell'
import { AuthShell } from '@/components/auth/AuthShell'
import SignupForm from '@/components/auth/SignupForm'

export const metadata = pageMeta('signup')

export default function Page() {
  return (
    <PublicShell page="signup" footer={false}>
      <AuthShell title="Signup to Get Started !" variant="signup">
        <SignupForm />
      </AuthShell>
    </PublicShell>
  )
}
