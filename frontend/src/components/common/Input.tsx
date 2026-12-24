import type { InputHTMLAttributes } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
}

export function Input({ error, id, label, ...props }: InputProps) {
  const inputId = id ?? props.name

  return (
    <div className="form-field">
      <label htmlFor={inputId}>{label}</label>
      <input
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${inputId}-error` : undefined}
        id={inputId}
        {...props}
      />
      {error && (
        <span className="field-error" id={`${inputId}-error`} role="alert">
          {error}
        </span>
      )}
    </div>
  )
}
