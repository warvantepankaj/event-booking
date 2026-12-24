import { useLocation } from 'react-router-dom'
import { AuthLayout } from '../../../components/auth/AuthLayout'
import { useAuth } from '../hooks/useAuth'
import { LoginForm } from '../components/LoginForm'

export function Login() {
  const location = useLocation()
  const { error } = useAuth()
  const registered = (location.state as { registered?: boolean } | null)?.registered

  return (
    <AuthLayout
      description="Sign in to find your next unforgettable experience."
      title="Welcome back"
    >
      {registered && (
        <p className="form-success" role="status">
          Your account is ready. Sign in to continue.
        </p>
      )}
      {error && <p className="form-error" role="alert">{error}</p>}
      <LoginForm />
    </AuthLayout>
  )
}
