function Textarea({
  id,
  label,
  name,
  value,
  onChange,
  placeholder = '',
  rows = 4,
  error = '',
  helperText = '',
  required = false,
  disabled = false,
  className = '',
  ...props
}) {
  const textareaId = id || name
  const errorId = `${textareaId}-error`
  const helperId = `${textareaId}-helper`

  const textareaClasses = [
    'common-textarea',
    error ? 'common-textarea--error' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className="common-textarea-group">
      {label && (
        <label htmlFor={textareaId} className="common-textarea-label">
          {label}
          {required && <span aria-hidden="true"> *</span>}
        </label>
      )}

      <textarea
        id={textareaId}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        className={textareaClasses}
        required={required}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : helperText ? helperId : undefined}
        {...props}
      />

      {error && (
        <small id={errorId} className="common-textarea-error">
          {error}
        </small>
      )}

      {!error && helperText && (
        <small id={helperId} className="common-textarea-helper">
          {helperText}
        </small>
      )}
    </div>
  )
}

export default Textarea
