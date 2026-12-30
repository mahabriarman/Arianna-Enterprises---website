import { ProductPrice } from '../../products/components/ProductCard.jsx'
import Button from '../../../components/common/Button.jsx'

export default function CartItem({ item, busy, onUpdate, onRemove }) {
  return (
    <article className="cart-item">
      {item.imageUrl && (
        <img src={item.imageUrl} alt={item.name} referrerPolicy="no-referrer" />
      )}
      <div className="cart-line">
        <h2>{item.name}</h2>
        <p>
          Size {item.size} · {item.colour}
        </p>
        {item.price !== null && (
          <p>
            <ProductPrice price={item.price} /> each
          </p>
        )}
        {!item.available && (
          <p className="cart-warning">
            Unavailable in this quantity or selection. Excluded from subtotal.
          </p>
        )}
        <div className="cart-actions">
          <Button
            variant="outline"
            aria-label={'Decrease quantity for ' + item.name}
            disabled={busy || !item.canDecrease}
            onClick={() => onUpdate(item.quantity - 1)}
          >
            −
          </Button>
          <span aria-label="Quantity">{item.quantity}</span>
          <Button
            variant="outline"
            aria-label={'Increase quantity for ' + item.name}
            disabled={busy || !item.canIncrease}
            onClick={() => onUpdate(item.quantity + 1)}
          >
            +
          </Button>
          <Button variant="outline" disabled={busy} onClick={onRemove}>
            Remove
          </Button>
        </div>
      </div>
      <div className="cart-line-total">
        <ProductPrice price={item.subtotal} />
      </div>
    </article>
  )
}
