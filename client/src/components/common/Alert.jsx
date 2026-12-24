function Alert({
  variant = 'info',
  title,
  children,
  dismissible = false,
  onClose,
  className = '',
}) {
  const alertClasses = ['common-alert', `common-alert--${variant}`, className]
    .filter(Boolean)
    .join(' ')

  return (
    <div
      className={alertClasses}
      role={variant === 'danger' ? 'alert' : 'status'}
    >
      <div className="common-alert-content">
        {title && <h4 className="common-alert-title">{title}</h4>}

        <div className="common-alert-message">{children}</div>
      </div>

      {dismissible && (
        <button
          type="button"
          className="common-alert-close"
          onClick={onClose}
          aria-label="Close alert"
        >
          &times;
        </button>
      )}
    </div>
  )
}

export default Alert
