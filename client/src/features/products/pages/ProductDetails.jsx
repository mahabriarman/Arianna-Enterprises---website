import { useAuth } from '../../auth/context/authContext.js'
import { useCart } from '../../cart/context/cartContext.js'
import { addItem } from '../../cart/services/cartService.js'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ProductPrice } from '../components/ProductCard.jsx'
import Alert from '../../../components/common/Alert.jsx'
import Button from '../../../components/common/Button.jsx'
import LoadingSpinner from '../../../components/common/LoadingSpinner.jsx'
import useCatalogue from '../hooks/useCatalogue.js'
import '../styles/Catalogue.css'

function Options({ label, values, selected, onSelect }) {
  return (
    <fieldset>
      <legend>{label}</legend>
      {[...new Set(values)].map((value) => (
        <label key={value}>
          <input
            type="radio"
            name={label}
            checked={selected === value}
            onChange={() => onSelect(value)}
            value={value}
          />
          <span>{value}</span>
        </label>
      ))}
    </fieldset>
  )
}

function ProductInfo({ product }) {
  const [size, setSize] = useState('')
  const [colour, setColour] = useState('')
  const { user } = useAuth()
  const { changeCart, busy } = useCart()
  const [notice, setNotice] = useState(null)
  async function add() {
    setNotice(null)
    try {
      const added = await changeCart(() =>
        addItem({ productId: product._id, size, colour, quantity: 1 }),
      )
      if (added)
        setNotice({
          variant: 'success',
          message: `${product.name} (${size}, ${colour}) added to your cart.`,
        })
    } catch (err) {
      setNotice({ variant: 'danger', message: err.message })
    }
  }
  const available = product.stock > 0
  return (
    <article className="catalogue-detail">
      <img
        src={product.imageUrl}
        referrerPolicy="no-referrer"
        alt={product.name}
      />
      <section>
        <p className="catalogue-category">{product.category}</p>
        <h1>{product.name}</h1>
        <ProductPrice price={product.price} />
        <p className={available ? 'catalogue-available' : 'catalogue-sold-out'}>
          {available ? 'In stock' : 'Out of stock'}
        </p>
        <p className="catalogue-description">{product.description}</p>
        <Options
          label="Size"
          values={product.sizes}
          selected={size}
          onSelect={setSize}
        />
        <Options
          label="Colour"
          values={product.colours}
          selected={colour}
          onSelect={setColour}
        />
        {!user && (
          <Alert>
            Please <Link to="/login">log in</Link> to add items to your cart.
          </Alert>
        )}
        {user?.role === 'admin' ? (
          <Alert>Shopping carts are available to customers only.</Alert>
        ) : (
          <Button
            disabled={!user || !available || !size || !colour}
            loading={busy}
            onClick={add}
          >
            Add to Cart
          </Button>
        )}
        {notice && (
          <Alert variant={notice.variant}>
            {notice.message}{' '}
            {notice.variant === 'success' && (
              <Link to="/customer/cart">View cart</Link>
            )}
          </Alert>
        )}
      </section>
    </article>
  )
}

export default function ProductDetails() {
  const { id } = useParams()
  const { data: product, error } = useCatalogue(id)
  return (
    <main className="container catalogue">
      <Link to="/products">← All products</Link>
      {error && <Alert variant="danger">{error}</Alert>}
      {!product && !error && <LoadingSpinner label="Loading product…" />}
      {product && <ProductInfo key={id} product={product} />}
    </main>
  )
}
