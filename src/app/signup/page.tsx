import { pageMeta } from '@/lib/page-metadata'
import { TemplatePage } from '@/components/templates/TemplatePage'
import { AuthShell } from '@/components/auth/AuthShell'
import SignupForm from '@/components/auth/SignupForm'

export const metadata = pageMeta('signup')

export default function Page() {
  return (
    <TemplatePage slug="signup">
      <AuthShell title="Signup to Get Started !" variant="signup">
        <SignupForm />
      </AuthShell>
    </TemplatePage>
  )
}
