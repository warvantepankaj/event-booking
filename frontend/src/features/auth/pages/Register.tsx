import { AuthLayout } from '../../../components/auth/AuthLayout'
import { RegisterForm } from '../components/RegisterForm'

export function Register() {
  return (
    <AuthLayout
      description="Create an account to book or organize amazing events."
      title="Join Eventify"
    >
      <RegisterForm />
    </AuthLayout>
  )
}
