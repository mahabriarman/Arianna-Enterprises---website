import { useEffect } from 'react'

function Modal({ open, onClose, title, children, className = '' }) {
  useEffect(() => {
    if (!open) return

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.()
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="common-modal-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose?.()
        }
      }}
    >
      <div
        className={`common-modal ${className}`.trim()}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? 'common-modal-title' : undefined}
      >
        <div className="common-modal-header">
          {title && <h2 id="common-modal-title">{title}</h2>}

          <button
            type="button"
            className="common-modal-close"
            onClick={onClose}
            aria-label="Close modal"
          >
            &times;
          </button>
        </div>

        <div className="common-modal-body">{children}</div>
      </div>
    </div>
  )
}

export default Modal
