function FormError({ message, className = '' }) {
  if (!message) return null

  return (
    <p className={`common-form-error ${className}`.trim()} role="alert">
      {message}
    </p>
  )
}

export default FormError
