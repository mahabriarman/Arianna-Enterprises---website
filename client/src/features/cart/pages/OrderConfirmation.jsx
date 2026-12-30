import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useAuth } from '../../auth/context/authContext.js'
import { getOrderById } from '../services/orderService.js'
import LoadingSpinner from '../../../components/common/LoadingSpinner.jsx'
import Alert from '../../../components/common/Alert.jsx'
import Card from '../../../components/common/Card.jsx'
import { ProductPrice } from '../../products/components/ProductCard.jsx'

export default function OrderConfirmation() {
  const { user } = useAuth()
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    getOrderById(id)
      .then((data) => {
        if (active) setOrder(data)
      })
      .catch((err) => {
        if (active) setError(err.message)
      })

    return () => {
      active = false
    }
  }, [id])

  if (user.role !== 'customer') return <Navigate to="/admin" replace />

  if (!order && !error) {
    return <LoadingSpinner label="Loading order details..." />
  }

  return (
    <main className="container shopping-cart">
      <h1>Order confirmation</h1>

      {error && <Alert variant="danger">{error}</Alert>}

      {order && (
        <>
          <Alert variant="success">
            Your order has been placed successfully!
          </Alert>

          <Card title="Order details">
            <p>
              <strong>Order ID:</strong> {order._id}
            </p>
            <p>
              <strong>Status:</strong> {order.status}
            </p>
            <p>
              <strong>Total amount:</strong>{' '}
              <ProductPrice price={order.totalAmount} />
            </p>
          </Card>

          <Card title="Delivery address">
            <p>{order.deliveryAddress.label}</p>
            <p>{order.deliveryAddress.line1}</p>
            {order.deliveryAddress.line2 && (
              <p>{order.deliveryAddress.line2}</p>
            )}
            <p>
              {order.deliveryAddress.city}, {order.deliveryAddress.state}
            </p>
            <p>
              {order.deliveryAddress.postalCode},{' '}
              {order.deliveryAddress.country}
            </p>
          </Card>

          <Card title="Ordered products">
            {order.products.map((item) => (
              <div key={item._id}>
                <p>
                  <strong>{item.product?.name ?? 'Product'}</strong>
                </p>
                <p>Size: {item.size}</p>
                <p>Colour: {item.colour}</p>
                <p>Quantity: {item.quantity}</p>
                <p>
                  Price: <ProductPrice price={item.price * item.quantity} />
                </p>
              </div>
            ))}
          </Card>

          <Link to="/products">Continue shopping</Link>
        </>
      )}
    </main>
  )
}
