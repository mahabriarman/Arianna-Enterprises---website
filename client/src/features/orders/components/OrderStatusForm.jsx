import { useRef, useState } from 'react'
import Alert from '../../../components/common/Alert.jsx'
import Button from '../../../components/common/Button.jsx'
import Card from '../../../components/common/Card.jsx'
import ConfirmationDialog from '../../../components/common/ConfirmationDialog.jsx'
import Select from '../../../components/common/Select.jsx'
import { updateOrderStatus } from '../services/orderService.js'

export default function OrderStatusForm({
  order,
  allowedStatuses,
  onUpdated,
  onConflict,
}) {
  const [selected, setSelected] = useState('')
  const [confirming, setConfirming] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(null)
  const inFlight = useRef(false)
  const nextStatus = allowedStatuses.includes(selected) ? selected : ''

  async function confirm() {
    if (inFlight.current || !nextStatus) return
    inFlight.current = true
    setLoading(true)
    setMessage(null)
    try {
      const result = await updateOrderStatus(
        order._id,
        nextStatus,
        order.status,
      )
      onUpdated(result)
      setSelected('')
      setMessage({ variant: 'success', text: 'Order status updated.' })
    } catch (error) {
      setMessage({ variant: 'danger', text: error.message })
      if (error.status === 409) onConflict()
    } finally {
      inFlight.current = false
      setConfirming(false)
      setLoading(false)
    }
  }

  return (
    <Card>
      <h2>Update order status</h2>
      {message && <Alert variant={message.variant}>{message.text}</Alert>}
      {allowedStatuses.length ? (
        <form
          className="order-status-form"
          onSubmit={(event) => {
            event.preventDefault()
            if (nextStatus && !inFlight.current) setConfirming(true)
          }}
        >
          <Select
            label="New status"
            name="newStatus"
            value={nextStatus}
            disabled={loading || confirming}
            options={allowedStatuses.map((value) => ({ value, label: value }))}
            onChange={(event) => setSelected(event.target.value)}
          />
          <Button
            type="submit"
            disabled={!nextStatus || confirming}
            loading={loading}
          >
            Update Status
          </Button>
        </form>
      ) : (
        <p>No further status changes are available.</p>
      )}
      <ConfirmationDialog
        open={confirming}
        title="Confirm status change"
        message={`Change this order from ${order.status} to ${nextStatus}?`}
        confirmText="Update Status"
        variant="primary"
        loading={loading}
        onClose={() => setConfirming(false)}
        onConfirm={confirm}
      />
    </Card>
  )
}
