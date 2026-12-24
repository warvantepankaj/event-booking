import type { ButtonHTMLAttributes, ReactNode } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
  fullWidth?: boolean
}

export function Button({
  children,
  className = '',
  fullWidth = false,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`button ${fullWidth ? 'button--full' : ''} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  )
}
