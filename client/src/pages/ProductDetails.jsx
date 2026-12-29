import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ProductPrice } from '../components/ProductCard.jsx'
import Alert from '../components/common/Alert.jsx'
import Button from '../components/common/Button.jsx'
import LoadingSpinner from '../components/common/LoadingSpinner.jsx'
import useCatalogue from '../hooks/useCatalogue.js'
import './Catalogue.css'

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
  const [showNotice, setShowNotice] = useState(false)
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
        <Button
          disabled={!available || !size || !colour}
          onClick={() => setShowNotice(true)}
        >
          Add to Cart
        </Button>
        {showNotice && (
          <Alert>
            Cart functionality is not available yet. No items were added.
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
