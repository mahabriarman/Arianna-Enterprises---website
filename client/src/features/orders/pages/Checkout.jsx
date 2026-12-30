import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import Alert from '../../../components/common/Alert.jsx'
import Button from '../../../components/common/Button.jsx'
import Card from '../../../components/common/Card.jsx'
import LoadingSpinner from '../../../components/common/LoadingSpinner.jsx'
import PageHeader from '../../../components/common/PageHeader.jsx'
import Select from '../../../components/common/Select.jsx'
import { useAuth } from '../../auth/context/authContext.js'
import { useCart } from '../../cart/context/cartContext.js'
import { getCart } from '../../cart/services/cartService.js'
import canCheckout from '../../cart/utils/canCheckout.js'
import { ProductPrice } from '../../products/components/ProductCard.jsx'
import { getAddresses } from '../../profile/services/userService.js'
import { createOrder } from '../services/orderService.js'
import '../styles/Orders.css'

function readAttempt(storageKey) {
  try {
    return JSON.parse(sessionStorage.getItem(storageKey))
  } catch {
    return null
  }
}

export default function Checkout() {
  const { user } = useAuth()
  if (user.role !== 'customer') return <Navigate to="/admin" replace />
  return <CustomerCheckout user={user} />
}

function CustomerCheckout({ user }) {
  const navigate = useNavigate()
  const { cart, loadError, busy, changeCart } = useCart()
  const [addresses, setAddresses] = useState(null)
  const [addressError, setAddressError] = useState('')
  const [selected, setSelected] = useState('')
  const [error, setError] = useState('')
  const storageKey = 'arianna.checkout.' + user.id
  const [attempt, setAttempt] = useState(() => readAttempt(storageKey))
  const defaultAddress =
    addresses?.find((address) => address.isDefault) ?? addresses?.[0]
  const addressId = selected || defaultAddress?._id || ''
  const eligible = canCheckout(cart)

  useEffect(() => {
    let active = true
    getAddresses().then(
      (items) => {
        if (active) setAddresses(items)
      },
      (failure) => {
        if (active) setAddressError(failure.message)
      },
    )
    return () => {
      active = false
    }
  }, [])

  function remember(value) {
    setAttempt(value)
    try {
      if (value) sessionStorage.setItem(storageKey, JSON.stringify(value))
      else sessionStorage.removeItem(storageKey)
    } catch {
      // This tab can still retry using its in-memory attempt.
    }
  }

  async function submit(event) {
    event.preventDefault()
    if (busy || (!attempt && (!addressId || !eligible))) return
    setError('')
    try {
      await changeCart(async () => {
        const request = attempt ?? {
          key: crypto.randomUUID(),
          addressId,
          checkoutToken: cart.checkoutToken,
        }
        remember(request)
        const order = await createOrder(request)
        remember(null)
        // A replay may happen after another tab refilled the cart. Read the current cart.
        const currentCart = await getCart().catch(() => null)
        navigate('/customer/orders/' + order._id + '/confirmation', {
          replace: true,
        })
        return currentCart
      })
    } catch (failure) {
      if (failure.status >= 400 && failure.status < 500) {
        remember(null)
        if (failure.status === 409) await changeCart(getCart).catch(() => {})
      }
      setError(failure.message || 'Unable to place your order.')
    }
  }

  return (
    <main className="container orders-page">
      <PageHeader
        title="Checkout"
        actions={<Link to="/customer/cart">Back to cart</Link>}
      />
      {error && <Alert variant="danger">{error}</Alert>}
      {attempt && !busy && (
        <Alert>
          There is an unfinished checkout attempt. Retry it to confirm whether
          the order was placed.
        </Alert>
      )}
      {loadError && <Alert variant="danger">{loadError}</Alert>}
      {addressError && <Alert variant="danger">{addressError}</Alert>}
      {((!addresses && !addressError) || (!cart && !loadError)) && (
        <LoadingSpinner label="Loading checkout…" />
      )}
      {cart && !eligible && !attempt && (
        <Alert>
          {cart.items.length
            ? 'Review unavailable items in your cart before checking out.'
            : 'Your cart is empty.'}
        </Alert>
      )}
      <form className="checkout-layout" onSubmit={submit}>
        <Card>
          <h2>Delivery information</h2>
          <p>{user.name}</p>
          <p>{user.email}</p>
          {user.phone && <p>{user.phone}</p>}
          <Select
            label="Saved delivery address"
            name="addressId"
            value={addressId}
            options={(addresses ?? []).map((address) => ({
              value: address._id,
              label: [
                address.label,
                address.line1,
                address.line2,
                address.city,
                address.state,
                address.postalCode,
                address.country,
              ]
                .filter(Boolean)
                .join(', '),
            }))}
            disabled={busy || Boolean(attempt)}
            onChange={(event) => setSelected(event.target.value)}
          />
          <Link to="/customer/profile#addresses-heading">
            {addresses?.length
              ? 'Manage saved addresses'
              : 'Add a delivery address'}
          </Link>
        </Card>
        <Card>
          <h2>Order summary</h2>
          {cart && (
            <>
              <ul className="order-items">
                {cart.items.map((item) => (
                  <li key={item._id}>
                    <div>
                      <strong>{item.name}</strong>
                      <p>
                        Size {item.size} · Colour {item.colour} · Quantity{' '}
                        {item.quantity}
                      </p>
                      {item.available ? (
                        <ProductPrice price={item.subtotal} />
                      ) : (
                        <p>Unavailable</p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
              <p>
                Total <ProductPrice price={cart.subtotal} />
              </p>
            </>
          )}
          <Button
            type="submit"
            loading={busy}
            disabled={!attempt && (!eligible || !addressId)}
          >
            {attempt ? 'Retry order' : 'Place Order'}
          </Button>
        </Card>
      </form>
    </main>
  )
}
