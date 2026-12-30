import { Link, useParams } from 'react-router-dom'
import Alert from '../../../components/common/Alert.jsx'
import Card from '../../../components/common/Card.jsx'
import LoadingSpinner from '../../../components/common/LoadingSpinner.jsx'
import PageHeader from '../../../components/common/PageHeader.jsx'
import { ProductPrice } from '../../products/components/ProductCard.jsx'
import OrderSummary from '../components/OrderSummary.jsx'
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
      {order && (
        <div className="order-list">
          <Card>
            <OrderSummary order={order} />
          </Card>
          <Card>
            <h2>Ordered products</h2>
            <ul className="order-items">
              {order.products.map((product, index) => (
                <li key={index}>
                  {product.imageUrl && (
                    <img
                      src={product.imageUrl}
                      alt=""
                      loading="lazy"
                      referrerPolicy="no-referrer"
                    />
                  )}
                  <div>
                    <h3>{product.name ?? 'Unavailable product'}</h3>
                    <p>
                      Size {product.size} · Colour {product.colour} · Quantity{' '}
                      {product.quantity}
                    </p>
                    <p>
                      Unit price <ProductPrice price={product.price} />
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <h2>Delivery address</h2>
            <p className="order-address">{order.deliveryAddress}</p>
          </Card>
        </div>
      )}
    </main>
  )
}
