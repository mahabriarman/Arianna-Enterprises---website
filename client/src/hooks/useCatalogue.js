import { useEffect, useState } from 'react'
import { getProducts, getProductById } from '../services/productService.js'

// The same API also serves admins. Keep their inactive items out of the storefront.
export default function useCatalogue(id) {
  const [result, setResult] = useState({})
  useEffect(() => {
    let ignore = false
    async function load() {
      try {
        const data = id ? await getProductById(id) : await getProducts()
        if (ignore) return
        if (id && !data.isActive) setResult({ id, error: 'Product not found.' })
        else
          setResult({
            id,
            data: id ? data : data.filter((item) => item.isActive),
          })
      } catch (err) {
        if (!ignore) setResult({ id, error: err.message })
      }
    }
    load()
    return () => {
      ignore = true
    }
  }, [id])
  return result.id === id ? result : {}
}
