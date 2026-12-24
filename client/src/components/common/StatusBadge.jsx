function StatusBadge({ status, variant = 'default', className = '' }) {
  const badgeClasses = [
    'common-status-badge',
    `common-status-badge--${variant}`,
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return <span className={badgeClasses}>{status}</span>
}

export default StatusBadge
