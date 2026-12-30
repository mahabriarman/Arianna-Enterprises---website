import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Alert from '../../../components/common/Alert.jsx'
import LoadingSpinner from '../../../components/common/LoadingSpinner.jsx'
import { getProductById } from '../services/productService.js'
import ProductForm from './ProductForm.jsx'

export default function EditProduct() {
  const { id } = useParams()
  return <LoadProduct key={id} id={id} />
}

function LoadProduct({ id }) {
  const [product, setProduct] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    let ignore = false
    getProductById(id)
      .then((data) => {
        if (!ignore) setProduct(data)
      })
      .catch((err) => {
        if (!ignore) setError(err.message)
      })
    return () => {
      ignore = true
    }
  }, [id])
  if (error)
    return (
      <main className="admin-products">
        <Alert variant="danger">{error}</Alert>
        <Link to="/admin/products">Back to products</Link>
      </main>
    )
  if (!product) return <LoadingSpinner label="Loading product…" />
  return <ProductForm product={product} />
}
