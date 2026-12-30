import { Link, useParams } from 'react-router-dom'
import Alert from '../../../components/common/Alert.jsx'
import LoadingSpinner from '../../../components/common/LoadingSpinner.jsx'
import PageHeader from '../../../components/common/PageHeader.jsx'
import OrderDetailContent from '../components/OrderDetailContent.jsx'
import useOrders from '../hooks/useOrders.js'
import '../styles/Orders.css'

export default function OrderDetails() {
  const { orderId } = useParams()
  const { data: order, error } = useOrders(orderId)

  return (
    <main className="container orders-page">
      <PageHeader
        title="Order details"
        actions={<Link to="/customer/orders">Back to order history</Link>}
      />
      {error && <Alert variant="danger">{error.message}</Alert>}
      {!order && !error && <LoadingSpinner label="Loading order details…" />}
      {order && <OrderDetailContent order={order} />}
    </main>
  )
}
