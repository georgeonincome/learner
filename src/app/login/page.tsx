import { pageMeta } from '@/lib/page-metadata'
import { TemplatePage } from '@/components/templates/TemplatePage'
import { AuthShell } from '@/components/auth/AuthShell'
import LoginForm from '@/components/auth/LoginForm'

export const metadata = pageMeta('login')

export default function Page() {
  return (
    <TemplatePage slug="login">
      <AuthShell title="Welcome Back">
        <LoginForm />
      </AuthShell>
    </TemplatePage>
  )
}
