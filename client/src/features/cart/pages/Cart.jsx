import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../../auth/context/authContext.js'
import { useCart } from '../context/cartContext.js'
import { updateItem, removeItem, clearCart } from '../services/cartService.js'
import CartItem from '../components/CartItem.jsx'
import CartSummary from '../components/CartSummary.jsx'
import LoadingSpinner from '../../../components/common/LoadingSpinner.jsx'
import Alert from '../../../components/common/Alert.jsx'
import ConfirmationDialog from '../../../components/common/ConfirmationDialog.jsx'
import EmptyState from '../../../components/common/EmptyState.jsx'
import '../styles/Cart.css'

export default function Cart() {
  const { user } = useAuth()
  const { cart, loadError, busy, changeCart } = useCart()
  const [confirm, setConfirm] = useState(false)
  const [notice, setNotice] = useState(null)
  if (user.role !== 'customer') return <Navigate to="/admin" replace />

  async function run(operation, message) {
    setNotice(null)
    try {
      if (await changeCart(operation))
        setNotice({ variant: 'success', message })
    } catch (err) {
      setNotice({ variant: 'danger', message: err.message })
    } finally {
      setConfirm(false)
    }
  }
  return (
    <main className="container shopping-cart">
      <Link to="/products">← Continue shopping</Link>
      <h1>Shopping cart</h1>
      {notice && <Alert variant={notice.variant}>{notice.message}</Alert>}
      {!cart &&
        (loadError ? (
          <Alert variant="danger">{loadError}</Alert>
        ) : (
          <LoadingSpinner label="Loading cart…" />
        ))}
      {cart?.items.length === 0 && (
        <EmptyState
          title="Your cart is empty"
          description="Browse the catalogue to find your next outfit."
          action={<Link to="/products">Shop products</Link>}
        />
      )}
      {cart?.items.length > 0 && (
        <div className="cart-layout">
          <div>
            {cart.items.map((item) => (
              <CartItem
                key={item._id}
                item={item}
                busy={busy}
                onUpdate={(quantity) =>
                  run(() => updateItem(item._id, quantity), 'Quantity updated.')
                }
                onRemove={() =>
                  run(() => removeItem(item._id), item.name + ' removed.')
                }
              />
            ))}
          </div>
          <CartSummary
            cart={cart}
            busy={busy}
            onClear={() => setConfirm(true)}
          />
        </div>
      )}
      <ConfirmationDialog
        open={confirm}
        title="Clear cart?"
        message="Remove all items from your cart?"
        confirmText="Remove all"
        loading={busy}
        onClose={() => setConfirm(false)}
        onConfirm={() => run(clearCart, 'Cart cleared.')}
      />
    </main>
  )
}
