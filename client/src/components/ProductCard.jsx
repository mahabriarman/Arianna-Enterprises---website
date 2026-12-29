import { Link } from 'react-router-dom'

const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
})

export function ProductPrice({ price }) {
  return <strong className="catalogue-price">{inr.format(price)}</strong>
}

export default function ProductCard({ product }) {
  return (
    <Link className="catalogue-card" to={'/products/' + product._id}>
      <div className="catalogue-photo">
        <img
          loading="lazy"
          referrerPolicy="no-referrer"
          src={product.imageUrl}
          alt={product.name}
        />
        {product.stock === 0 && <span>Out of stock</span>}
      </div>
      <p className="catalogue-category">{product.category}</p>
      <h2>{product.name}</h2>
      <ProductPrice price={product.price} />
    </Link>
  )
}
