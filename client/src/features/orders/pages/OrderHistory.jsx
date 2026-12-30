import { Link } from 'react-router-dom'
import Alert from '../../../components/common/Alert.jsx'
import Card from '../../../components/common/Card.jsx'
import EmptyState from '../../../components/common/EmptyState.jsx'
import LoadingSpinner from '../../../components/common/LoadingSpinner.jsx'
import PageHeader from '../../../components/common/PageHeader.jsx'
import OrderSummary from '../components/OrderSummary.jsx'
import useOrders from '../hooks/useOrders.js'
import '../styles/Orders.css'

export default function OrderHistory() {
  const { data: orders, error } = useOrders()

  return (
    <main className="container orders-page">
      <PageHeader title="Order history" />
      {error && <Alert variant="danger">{error.message}</Alert>}
      {!orders && !error && <LoadingSpinner label="Loading your orders…" />}
      {orders?.length === 0 && (
        <EmptyState
          title="No orders yet"
          description="Your orders will appear here after you place them."
          action={<Link to="/products">Browse products</Link>}
        />
      )}
      {!!orders?.length && (
        <ul className="order-list">
          {orders.map((order) => (
            <li key={order._id}>
              <Card>
                <OrderSummary order={order} />
                <ul className="order-products">
                  {order.products.map((product, index) => (
                    <li key={index}>
                      {product.name ?? 'Unavailable product'} ×{' '}
                      {product.quantity}
                    </li>
                  ))}
                </ul>
                <Link
                  className="common-button common-button--secondary"
                  to={'/customer/orders/' + order._id}
                  aria-label={'View order details for ' + order._id}
                >
                  View Order Details
                </Link>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
