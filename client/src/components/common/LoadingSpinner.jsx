function LoadingSpinner({
  size = 'medium',
  label = 'Loading...',
  className = '',
}) {
  const spinnerClasses = [
    'common-loading-spinner',
    `common-loading-spinner--${size}`,
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className="common-loading-container" role="status" aria-label={label}>
      <span className={spinnerClasses} aria-hidden="true" />
      <span className="common-loading-label">{label}</span>
    </div>
  )
}

export default LoadingSpinner
