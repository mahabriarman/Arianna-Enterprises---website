import { Link, useLocation, useParams } from 'react-router-dom'
import Alert from '../../../components/common/Alert.jsx'
import Card from '../../../components/common/Card.jsx'
import LoadingSpinner from '../../../components/common/LoadingSpinner.jsx'
import PageHeader from '../../../components/common/PageHeader.jsx'
import OrderDetailContent from '../components/OrderDetailContent.jsx'
import OrderStatusForm from '../components/OrderStatusForm.jsx'
import useAdminOrderData from '../hooks/useAdminOrderData.js'
import '../styles/Orders.css'

export default function AdminOrderDetails() {
  const { orderId } = useParams()
  const { state } = useLocation()
  const { data, error, refresh, applyStatus } = useAdminOrderData(
    '/' + encodeURIComponent(orderId),
  )
  const order = data?.order

  return (
    <main className="container orders-page">
      <PageHeader
        title="Order details"
        actions={
          <Link
            className="common-button common-button--secondary"
            to="/admin/orders"
            state={state}
          >
            Back to Orders
          </Link>
        }
      />
      {error && <Alert variant="danger">{error.message}</Alert>}
      {!order && !error && <LoadingSpinner label="Loading order details…" />}
      {order && (
        <OrderDetailContent order={order}>
          <OrderStatusForm
            key={order._id}
            order={order}
            allowedStatuses={data.allowedStatuses ?? []}
            onUpdated={applyStatus}
            onConflict={refresh}
          />
          <Card>
            <h2>Customer</h2>
            {order.customer ? (
              <dl className="order-summary">
                <div>
                  <dt>Name</dt>
                  <dd>{order.customer.name}</dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd>{order.customer.email}</dd>
                </div>
                {order.customer.phone && (
                  <div>
                    <dt>Phone</dt>
                    <dd>{order.customer.phone}</dd>
                  </div>
                )}
              </dl>
            ) : (
              <p>Customer information is unavailable.</p>
            )}
          </Card>
        </OrderDetailContent>
      )}
    </main>
  )
}
