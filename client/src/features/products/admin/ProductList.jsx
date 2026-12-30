import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Alert from '../../../components/common/Alert.jsx'
import Button from '../../../components/common/Button.jsx'
import ConfirmationDialog from '../../../components/common/ConfirmationDialog.jsx'
import EmptyState from '../../../components/common/EmptyState.jsx'
import LoadingSpinner from '../../../components/common/LoadingSpinner.jsx'
import PageHeader from '../../../components/common/PageHeader.jsx'
import StatusBadge from '../../../components/common/StatusBadge.jsx'
import Table from '../../../components/common/Table.jsx'
import { getProducts, deleteProduct } from '../services/productService.js'
import './Products.css'

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
})

export default function ProductList() {
  const navigate = useNavigate()
  const location = useLocation()
  const [message, setMessage] = useState(location.state?.message)
  const [products, setProducts] = useState(null)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    let ignore = false
    getProducts()
      .then((data) => {
        if (!ignore) setProducts(data)
      })
      .catch((err) => {
        if (!ignore) setError(err.message)
      })
    return () => {
      ignore = true
    }
  }, [])

  async function confirmDelete() {
    if (deleting || !selected) return
    setDeleting(true)
    setMessage('')
    setError('')
    try {
      await deleteProduct(selected._id)
      setProducts((items) => items.filter((item) => item._id !== selected._id))
      setMessage(selected.name + ' deleted.')
    } catch (err) {
      setError(err.message)
    } finally {
      setDeleting(false)
      setSelected(null)
    }
  }

  const columns = [
    {
      key: 'imageUrl',
      header: 'Image',
      render: (p) => (
        <img
          width="56"
          height="68"
          loading="lazy"
          referrerPolicy="no-referrer"
          src={p.imageUrl}
          alt=""
        />
      ),
    },
    { key: 'name', header: 'Product' },
    { key: 'category', header: 'Category' },
    { key: 'price', header: 'Price', render: (p) => currency.format(p.price) },
    { key: 'sizes', header: 'Sizes', render: (p) => p.sizes.join(', ') },
    { key: 'colours', header: 'Colours', render: (p) => p.colours.join(', ') },
    { key: 'stock', header: 'Stock' },
    {
      key: 'isActive',
      header: 'Status',
      render: (p) => (
        <StatusBadge
          status={p.isActive ? 'Active' : 'Inactive'}
          variant={p.isActive ? 'success' : 'default'}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (p) => (
        <div className="product-actions">
          <Button variant="outline" onClick={() => navigate('edit/' + p._id)}>
            Edit
          </Button>
          <Button variant="danger" onClick={() => setSelected(p)}>
            Delete
          </Button>
        </div>
      ),
    },
  ]
  return (
    <main className="admin-products">
      <Link to="/admin">Admin dashboard</Link>
      <PageHeader
        title="Products"
        actions={<Button onClick={() => navigate('add')}>Add Product</Button>}
      />
      {message && <Alert variant="success">{message}</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}
      {!products && !error && <LoadingSpinner label="Loading products…" />}
      {products?.length === 0 && (
        <EmptyState
          title="No products yet"
          description="Add a product to get started."
        />
      )}
      {products?.length > 0 && (
        <Table columns={columns} data={products} rowKey="_id" />
      )}
      <ConfirmationDialog
        open={!!selected}
        title="Delete product?"
        message={`Permanently delete “${selected?.name}”? This cannot be undone.`}
        confirmText="Delete product"
        loading={deleting}
        onClose={() => setSelected(null)}
        onConfirm={confirmDelete}
      />
    </main>
  )
}
