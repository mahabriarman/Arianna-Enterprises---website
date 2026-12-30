import { Link } from 'react-router-dom'
import { ProductPrice } from '../../products/components/ProductCard.jsx'
import Card from '../../../components/common/Card.jsx'
import Button from '../../../components/common/Button.jsx'
import canCheckout from '../utils/canCheckout.js'

export default function CartSummary({ cart, busy, onClear }) {
  return (
    <Card title="Cart summary" className="cart-summary">
      <p>
        Total quantity <strong>{cart.totalQuantity}</strong>
      </p>
      <p>
        Subtotal <ProductPrice price={cart.subtotal} />
      </p>
      {!busy && canCheckout(cart) ? (
        <Link
          className="common-button common-button--primary"
          to="/customer/checkout"
        >
          Proceed to Checkout
        </Link>
      ) : (
        <Button disabled>Proceed to Checkout</Button>
      )}
      <Button variant="outline" disabled={busy} onClick={onClear}>
        Clear cart
      </Button>
    </Card>
  )
}
