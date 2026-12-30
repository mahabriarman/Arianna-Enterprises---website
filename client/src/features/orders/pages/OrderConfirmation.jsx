import { Link, useParams } from 'react-router-dom'
import Alert from '../../../components/common/Alert.jsx'
import Card from '../../../components/common/Card.jsx'
import LoadingSpinner from '../../../components/common/LoadingSpinner.jsx'
import PageHeader from '../../../components/common/PageHeader.jsx'
import OrderSummary from '../components/OrderSummary.jsx'
import useOrders from '../hooks/useOrders.js'
import '../styles/Orders.css'

export default function OrderConfirmation() {
  const { orderId } = useParams()
  const { data: order, error } = useOrders(orderId)

  return (
    <main className="container orders-page">
      <PageHeader title="Order confirmation" />
      {error && <Alert variant="danger">{error.message}</Alert>}
      {!order && !error && <LoadingSpinner label="Loading confirmation…" />}
      {order && (
        <Card>
          <Alert variant="success">Your order was placed successfully.</Alert>
          <OrderSummary order={order} />
        </Card>
      )}
      <nav className="checkout-links" aria-label="Order navigation">
        {order && (
          <Link to={'/customer/orders/' + order._id}>View order details</Link>
        )}
        <Link to="/customer/orders">My Orders</Link>
        <Link to="/products">Continue shopping</Link>
      </nav>
    </main>
  )
}
