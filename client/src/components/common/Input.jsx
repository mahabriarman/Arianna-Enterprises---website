function Input({
  id,
  label,
  type = 'text',
  name,
  value,
  onChange,
  placeholder = '',
  error = '',
  helperText = '',
  required = false,
  disabled = false,
  className = '',
  ...props
}) {
  const inputId = id || name
  const errorId = `${inputId}-error`
  const helperId = `${inputId}-helper`

  const inputClasses = [
    'common-input',
    error ? 'common-input--error' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className="common-input-group">
      {label && (
        <label htmlFor={inputId} className="common-input-label">
          {label}
          {required && <span aria-hidden="true"> *</span>}
        </label>
      )}

      <input
        id={inputId}
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={inputClasses}
        required={required}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : helperText ? helperId : undefined}
        {...props}
      />

      {error && (
        <small id={errorId} className="common-input-error">
          {error}
        </small>
      )}

      {!error && helperText && (
        <small id={helperId} className="common-input-helper">
          {helperText}
        </small>
      )}
    </div>
  )
}

export default Input
