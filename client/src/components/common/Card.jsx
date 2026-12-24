function Card({
  children,
  title,
  description,
  variant = 'default',
  className = '',
  ...props
}) {
  const cardClasses = ['common-card', `common-card--${variant}`, className]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={cardClasses} {...props}>
      {(title || description) && (
        <div className="common-card-header">
          {title && <h3 className="common-card-title">{title}</h3>}

          {description && (
            <p className="common-card-description">{description}</p>
          )}
        </div>
      )}

      <div className="common-card-body">{children}</div>
    </div>
  )
}

export default Card
