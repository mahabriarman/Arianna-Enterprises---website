import { Link, useSearchParams } from 'react-router-dom'
import ProductGrid from '../components/ProductGrid.jsx'
import CatalogueFilters from '../components/CatalogueFilters.jsx'
import Alert from '../../../components/common/Alert.jsx'
import EmptyState from '../../../components/common/EmptyState.jsx'
import LoadingSpinner from '../../../components/common/LoadingSpinner.jsx'
import useCatalogue from '../hooks/useCatalogue.js'
import {
  catalogueOptions,
  filterCatalogue,
  readFilters,
  updateFilters,
} from '../utils/catalogueFilters.js'
import '../styles/Catalogue.css'

export default function ProductList() {
  const { data: products, error } = useCatalogue()
  const [params, setParams] = useSearchParams()
  const filters = readFilters(params)
  const hasFilters = Object.values(filters).some(Boolean)
  const { matches, priceError } = products
    ? filterCatalogue(products, filters)
    : {}
  return (
    <main className="container catalogue">
      <Link to="/">← Arianna Enterprises</Link>
      <header>
        <h1>Product catalogue</h1>
      </header>
      {products && (
        <CatalogueFilters
          filters={filters}
          options={catalogueOptions(products)}
          priceError={priceError}
          onChange={(name, value) =>
            setParams((current) => updateFilters(current, { [name]: value }), {
              replace: name === 'search' || name.endsWith('Price'),
            })
          }
          onClear={() => setParams((current) => updateFilters(current))}
        />
      )}
      {error && <Alert variant="danger">{error}</Alert>}
      {!products && !error && <LoadingSpinner label="Loading products…" />}
      {matches && (
        <p className="catalogue-result-count" role="status">
          {matches.length} {matches.length === 1 ? 'product' : 'products'} found
        </p>
      )}
      {matches?.length === 0 && (
        <EmptyState
          title="No products found"
          description={
            hasFilters
              ? 'Try a different search or clear your filters.'
              : 'Check back soon for new arrivals.'
          }
        />
      )}
      {matches?.length > 0 && <ProductGrid products={matches} />}
    </main>
  )
}
