interface LoaderProps {
  label?: string
}

export function Loader({ label = 'Loading' }: LoaderProps) {
  return (
    <div className="loader" role="status" aria-label={label}>
      <span className="loader__spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}
