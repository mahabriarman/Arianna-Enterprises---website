import Card from '../../../components/common/Card.jsx'
import { ProductPrice } from '../../products/components/ProductCard.jsx'
import OrderSummary from './OrderSummary.jsx'

export default function OrderDetailContent({ order, children }) {
  return (
    <div className="order-list">
      <Card>
        <OrderSummary order={order} />
      </Card>
      {children}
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
  )
}
