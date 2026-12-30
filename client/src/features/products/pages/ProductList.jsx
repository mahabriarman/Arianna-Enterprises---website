import { Link, useSearchParams } from 'react-router-dom'
import ProductGrid from '../components/ProductGrid.jsx'
import Select from '../../../components/common/Select.jsx'
import Alert from '../../../components/common/Alert.jsx'
import EmptyState from '../../../components/common/EmptyState.jsx'
import LoadingSpinner from '../../../components/common/LoadingSpinner.jsx'
import useCatalogue from '../hooks/useCatalogue.js'
import '../styles/Catalogue.css'

export default function ProductList() {
  const { data: products, error } = useCatalogue()
  const [params, setParams] = useSearchParams()
  const category = params.get('category') || ''
  const categories = [...new Set(products?.map((p) => p.category))].sort()
  const visible = category
    ? products?.filter((p) => p.category === category)
    : products
  return (
    <main className="container catalogue">
      <Link to="/">← Arianna Enterprises</Link>
      <header>
        <h1>Product catalogue</h1>
        {products?.length > 0 && (
          <Select
            label="Category"
            name="category"
            value={category}
            placeholder="All categories"
            options={categories.map((value) => ({ value, label: value }))}
            onChange={(event) =>
              setParams(
                event.target.value ? { category: event.target.value } : {},
              )
            }
          />
        )}
      </header>
      {error && <Alert variant="danger">{error}</Alert>}
      {!products && !error && <LoadingSpinner label="Loading products…" />}
      {visible?.length === 0 && (
        <EmptyState
          title="No products found"
          description={
            category
              ? 'Try another category.'
              : 'Check back soon for new arrivals.'
          }
          action={category && <Link to="/products">Show all products</Link>}
        />
      )}
      {visible?.length > 0 && <ProductGrid products={visible} />}
    </main>
  )
}
