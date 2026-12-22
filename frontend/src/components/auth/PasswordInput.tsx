import { useState } from 'react'
import type { ChangeEvent } from 'react'
import { Input } from '../common/Input'

interface PasswordInputProps {
  autoComplete: string
  error?: string
  label?: string
  minLength?: number
  name: string
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void
  required?: boolean
  value?: string
}

export function PasswordInput({
  autoComplete,
  error,
  label = 'Password',
  minLength,
  name,
  onChange,
  required = true,
  value,
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="password-field">
      <Input
        autoComplete={autoComplete}
        error={error}
        label={label}
        minLength={minLength}
        name={name}
        onChange={onChange}
        required={required}
        type={visible ? 'text' : 'password'}
        value={value}
      />
      <button
        aria-label={visible ? 'Hide password' : 'Show password'}
        className="password-toggle"
        onClick={() => setVisible((current) => !current)}
        type="button"
      >
        {visible ? 'Hide' : 'Show'}
      </button>
    </div>
  )
}
