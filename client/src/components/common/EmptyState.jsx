function EmptyState({
  title = 'No data found',
  description = 'There is nothing to display right now.',
  action,
  className = '',
}) {
  return (
    <div className={`common-empty-state ${className}`.trim()} role="status">
      <div className="common-empty-state-content">
        <h3 className="common-empty-state-title">{title}</h3>

        <p className="common-empty-state-description">{description}</p>

        {action && <div className="common-empty-state-action">{action}</div>}
      </div>
    </div>
  )
}

export default EmptyState
