import { ProductPrice } from '../../products/components/ProductCard.jsx'
import Card from '../../../components/common/Card.jsx'
import Button from '../../../components/common/Button.jsx'

export default function CartSummary({ cart, busy, onClear }) {
  return (
    <Card title="Cart summary" className="cart-summary">
      <p>
        Total quantity <strong>{cart.totalQuantity}</strong>
      </p>
      <p>
        Subtotal <ProductPrice price={cart.subtotal} />
      </p>
      <Button variant="outline" disabled={busy} onClick={onClear}>
        Clear cart
      </Button>
    </Card>
  )
}
