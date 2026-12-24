function SearchInput({
  value,
  onChange,
  placeholder = 'Search...',
  label = 'Search',
  name = 'search',
  disabled = false,
  className = '',
  ...props
}) {
  return (
    <div className={`common-search-input ${className}`.trim()}>
      <label htmlFor={name} className="common-search-label">
        {label}
      </label>

      <input
        id={name}
        type="search"
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        className="common-search-field"
        {...props}
      />
    </div>
  )
}

export default SearchInput
