const filterNames = [
  'search',
  'category',
  'size',
  'colour',
  'minPrice',
  'maxPrice',
]

export function readFilters(params) {
  return Object.fromEntries(
    filterNames.map((name) => [name, params.get(name) ?? '']),
  )
}

export function updateFilters(params, changes) {
  const next = new URLSearchParams(params)
  for (const name of filterNames) {
    const value = changes ? changes[name] : ''
    if (value) next.set(name, value)
    else if (value === '') next.delete(name)
  }
  return next
}

export function catalogueOptions(products) {
  const sortedUnique = (values) =>
    [...new Set(values)].sort((a, b) =>
      a.localeCompare(b, undefined, { numeric: true }),
    )

  return {
    category: sortedUnique(products.map((product) => product.category)),
    size: sortedUnique(products.flatMap((product) => product.sizes)),
    colour: sortedUnique(products.flatMap((product) => product.colours)),
  }
}

function parsePrice(value) {
  const trimmed = value.trim()
  if (!trimmed) return null
  return /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(trimmed) ? Number(trimmed) : NaN
}

export function filterCatalogue(products, filters) {
  const { search, category, size, colour, minPrice, maxPrice } = filters
  const min = parsePrice(minPrice)
  const max = parsePrice(maxPrice)
  const invalid = (price) => price !== null && !Number.isFinite(price)
  if (invalid(min) || invalid(max)) {
    return { priceError: 'Enter a valid non-negative price.' }
  }
  if (min !== null && max !== null && min > max) {
    return {
      priceError: 'Minimum price must be less than or equal to maximum price.',
    }
  }

  const query = search.trim().toLowerCase()
  return {
    matches: products.filter(
      (product) =>
        (!query || product.name.toLowerCase().includes(query)) &&
        (!category || product.category === category) &&
        (!size || product.sizes.includes(size)) &&
        (!colour || product.colours.includes(colour)) &&
        (min === null || product.price >= min) &&
        (max === null || product.price <= max),
    ),
  }
}
