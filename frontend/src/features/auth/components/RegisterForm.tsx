import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import type { RegisterInput } from '../types/auth.types'
import { Button } from '../../../components/common/Button'
import { Input } from '../../../components/common/Input'
import { PasswordInput } from '../../../components/auth/PasswordInput'

export function RegisterForm() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [role, setRole] = useState<RegisterInput['role']>('CUSTOMER')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    setSubmitting(true)

    try {
      await register({ name, email, password, role })
      navigate('/login', { replace: true, state: { registered: true } })
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'Unable to create your account. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <Input
        autoComplete="name"
        label="Full name"
        maxLength={100}
        minLength={2}
        name="name"
        onChange={(event) => setName(event.target.value)}
        required
        value={name}
      />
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
        autoComplete="new-password"
        label="Password (at least 8 characters)"
        minLength={8}
        name="password"
        onChange={(event) => setPassword(event.target.value)}
        value={password}
      />
      <div className="form-field">
        <label htmlFor="role">I want to</label>
        <select
          id="role"
          onChange={(event) => {
            setRole(event.target.value === 'ORGANIZER' ? 'ORGANIZER' : 'CUSTOMER')
          }}
          value={role}
        >
          <option value="CUSTOMER">Attend events</option>
          <option value="ORGANIZER">Organize events</option>
        </select>
      </div>
      <Input
        autoComplete="new-password"
        label="Confirm password"
        name="confirm-password"
        onChange={(event) => setConfirmPassword(event.target.value)}
        required
        type="password"
        value={confirmPassword}
      />
      {error && <p className="form-error" role="alert">{error}</p>}
      <Button disabled={submitting} fullWidth type="submit">
        {submitting ? 'Creating account…' : 'Create account'}
      </Button>
      <p className="auth-switch">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </form>
  )
}
