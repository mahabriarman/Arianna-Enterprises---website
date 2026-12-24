import Modal from './Modal.jsx'
import Button from './Button.jsx'

function ConfirmationDialog({
  open,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  message = 'Do you want to continue with this action?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'danger',
  loading = false,
}) {
  return (
    <Modal
      open={open}
      onClose={loading ? undefined : onClose}
      title={title}
      className="common-confirmation-dialog"
    >
      <p className="common-confirmation-message">{message}</p>

      <div className="common-confirmation-actions">
        <Button variant="outline" onClick={onClose} disabled={loading}>
          {cancelText}
        </Button>

        <Button variant={variant} onClick={onConfirm} loading={loading}>
          {confirmText}
        </Button>
      </div>
    </Modal>
  )
}

export default ConfirmationDialog
