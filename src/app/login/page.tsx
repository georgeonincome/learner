import { pageMeta } from '@/lib/page-metadata'
import { PublicShell } from '@/components/site/PublicShell'
import { AuthShell } from '@/components/auth/AuthShell'
import LoginForm from '@/components/auth/LoginForm'

export const metadata = pageMeta('login')

export default function Page() {
  return (
    <PublicShell page="login" footer={false}>
      <AuthShell title="Welcome Back">
        <LoginForm />
      </AuthShell>
    </PublicShell>
  )
}
