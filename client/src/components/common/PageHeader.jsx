function PageHeader({ title, description, actions, className = '' }) {
  return (
    <div className={`common-page-header ${className}`.trim()}>
      <div className="common-page-header-content">
        <h1 className="common-page-header-title">{title}</h1>

        {description && (
          <p className="common-page-header-description">{description}</p>
        )}
      </div>

      {actions && <div className="common-page-header-actions">{actions}</div>}
    </div>
  )
}

export default PageHeader
