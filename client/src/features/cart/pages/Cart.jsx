import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/context/authContext.js'
import { useCart } from '../context/cartContext.js'
import { updateItem, removeItem, clearCart } from '../services/cartService.js'
import { getAddresses } from '../../profile/services/userService.js'
import { createOrder } from '../services/orderService.js'
import CartItem from '../components/CartItem.jsx'
import CartSummary from '../components/CartSummary.jsx'
import LoadingSpinner from '../../../components/common/LoadingSpinner.jsx'
import Alert from '../../../components/common/Alert.jsx'
import Button from '../../../components/common/Button.jsx'
import Select from '../../../components/common/Select.jsx'
import ConfirmationDialog from '../../../components/common/ConfirmationDialog.jsx'
import EmptyState from '../../../components/common/EmptyState.jsx'
import '../styles/Cart.css'

export default function Cart() {
  const { user } = useAuth()
  const { cart, loadError, busy, changeCart } = useCart()
  const navigate = useNavigate()

  const [confirm, setConfirm] = useState(false)
  const [notice, setNotice] = useState(null)
  const [addresses, setAddresses] = useState([])
  const [addressId, setAddressId] = useState('')
  const [addressLoading, setAddressLoading] = useState(true)
  const [addressError, setAddressError] = useState('')
  const [placingOrder, setPlacingOrder] = useState(false)

  useEffect(() => {
    let active = true

    getAddresses()
      .then((data) => {
        if (!active) return

        setAddresses(data)
        const defaultAddress = data.find((address) => address.isDefault)
        setAddressId(defaultAddress?._id ?? data[0]?._id ?? '')
      })
      .catch((err) => {
        if (active) setAddressError(err.message)
      })
      .finally(() => {
        if (active) setAddressLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  if (user.role !== 'customer') return <Navigate to="/admin" replace />

  async function run(operation, message) {
    setNotice(null)
    try {
      if (await changeCart(operation)) {
        setNotice({ variant: 'success', message })
      }
    } catch (err) {
      setNotice({ variant: 'danger', message: err.message })
    } finally {
      setConfirm(false)
    }
  }

  async function handlePlaceOrder() {
    if (!addressId) {
      setNotice({
        variant: 'danger',
        message: 'Please select a delivery address.',
      })
      return
    }

    setNotice(null)
    setPlacingOrder(true)

    try {
      const order = await createOrder(addressId)
      navigate(`/customer/orders/${order._id}`)
    } catch (err) {
      setNotice({
        variant: 'danger',
        message: err.message,
      })
    } finally {
      setPlacingOrder(false)
    }
  }

  return (
    <main className="container shopping-cart">
      <Link to="/products">? Continue shopping</Link>

      <h1>Shopping cart</h1>

      {notice && <Alert variant={notice.variant}>{notice.message}</Alert>}

      {!cart &&
        (loadError ? (
          <Alert variant="danger">{loadError}</Alert>
        ) : (
          <LoadingSpinner label="Loading cart..." />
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
                busy={busy || placingOrder}
                onUpdate={(quantity) =>
                  run(() => updateItem(item._id, quantity), 'Quantity updated.')
                }
                onRemove={() =>
                  run(() => removeItem(item._id), item.name + ' removed.')
                }
              />
            ))}
          </div>

          <div className="cart-checkout">
            <CartSummary
              cart={cart}
              busy={busy || placingOrder}
              onClear={() => setConfirm(true)}
            />

            <section className="checkout-section">
              <h2>Delivery address</h2>

              {addressLoading && (
                <LoadingSpinner label="Loading addresses..." />
              )}

              {addressError && <Alert variant="danger">{addressError}</Alert>}

              {!addressLoading && !addressError && addresses.length === 0 && (
                <Alert variant="warning">
                  No saved delivery address found. Please add an address before
                  placing your order.{' '}
                  <Link to="/customer/profile">Add address</Link>
                </Alert>
              )}

              {!addressLoading && addresses.length > 0 && (
                <Select
                  id="checkout-address"
                  name="addressId"
                  label="Choose delivery address"
                  value={addressId}
                  onChange={(event) => setAddressId(event.target.value)}
                  options={addresses.map((address) => ({
                    value: address._id,
                    label: `${address.label || 'Address'} - ${address.line1}, ${address.city}`,
                  }))}
                  required
                  disabled={placingOrder || busy}
                />
              )}

              <Button
                type="button"
                className="place-order-button"
                disabled={
                  busy ||
                  placingOrder ||
                  addressLoading ||
                  addresses.length === 0 ||
                  Boolean(addressError)
                }
                loading={placingOrder}
                onClick={handlePlaceOrder}
              >
                Place Order
              </Button>
            </section>
          </div>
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
