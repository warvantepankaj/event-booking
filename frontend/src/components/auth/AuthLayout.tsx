import type { ReactNode } from 'react'

interface AuthLayoutProps {
  children: ReactNode
  description: string
  title: string
}

export function AuthLayout({ children, description, title }: AuthLayoutProps) {
  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-title">
        <a className="brand" href="/" aria-label="Eventify home">
          eventify<span>.</span>
        </a>
        <div className="auth-heading">
          <h1 id="auth-title">{title}</h1>
          <p>{description}</p>
        </div>
        {children}
      </section>
      <p className="auth-footer">Discover moments worth remembering.</p>
    </main>
  )
}
