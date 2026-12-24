import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { Button } from '../../../components/common/Button'
import { Input } from '../../../components/common/Input'
import { PasswordInput } from '../../../components/auth/PasswordInput'
import { useNavigate } from 'react-router-dom'

export function LoginForm() {
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      await login({ email, password })
      navigate('/', { replace: true })
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'Unable to sign in. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <Input
        autoComplete="email"
        label="Email address"
        name="email"
        onChange={(event) => setEmail(event.target.value)}
        required
        type="email"
        value={email}
      />
      <PasswordInput
        autoComplete="current-password"
        name="password"
        onChange={(event) => setPassword(event.target.value)}
        value={password}
      />
      {error && <p className="form-error" role="alert">{error}</p>}
      <Button disabled={submitting} fullWidth type="submit">
        {submitting ? 'Signing in…' : 'Sign in'}
      </Button>
      <p className="auth-switch">
        New to Eventify? <Link to="/register">Create an account</Link>
      </p>
    </form>
  )
}
