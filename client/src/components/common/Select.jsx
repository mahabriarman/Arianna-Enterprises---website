function Select({
  id,
  label,
  name,
  value,
  onChange,
  options = [],
  placeholder = 'Select an option',
  error = '',
  helperText = '',
  required = false,
  disabled = false,
  className = '',
  ...props
}) {
  const selectId = id || name
  const errorId = `${selectId}-error`
  const helperId = `${selectId}-helper`

  const selectClasses = [
    'common-select',
    error ? 'common-select--error' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className="common-select-group">
      {label && (
        <label htmlFor={selectId} className="common-select-label">
          {label}
          {required && <span aria-hidden="true"> *</span>}
        </label>
      )}

      <select
        id={selectId}
        name={name}
        value={value}
        onChange={onChange}
        className={selectClasses}
        required={required}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : helperText ? helperId : undefined}
        {...props}
      >
        <option value="">{placeholder}</option>

        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {error && (
        <small id={errorId} className="common-select-error">
          {error}
        </small>
      )}

      {!error && helperText && (
        <small id={helperId} className="common-select-helper">
          {helperText}
        </small>
      )}
    </div>
  )
}

export default Select
