import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  catalogueOptions,
  filterCatalogue,
  readFilters,
  updateFilters,
} from './catalogueFilters.js'

const products = [
  {
    name: 'Linen Shirt',
    category: 'Shirts',
    sizes: ['M', 'L'],
    colours: ['Blue'],
    price: 499.5,
  },
  {
    name: 'Cotton Shirt',
    category: 'Shirts',
    sizes: ['S'],
    colours: ['White'],
    price: 350,
  },
  {
    name: 'Linen Trousers',
    category: 'Trousers',
    sizes: ['L'],
    colours: ['White', 'Blue'],
    price: 650,
  },
  {
    name: 'Free Sample',
    category: 'Samples',
    sizes: ['S'],
    colours: ['White'],
    price: 0,
  },
]

const query = (values) =>
  filterCatalogue(products, readFilters(new URLSearchParams(values)))
const matchedNames = (values) => query(values).matches.map(({ name }) => name)

test('finds complete and partial names regardless of case and surrounding spaces', () => {
  assert.deepEqual(matchedNames({ search: 'Linen Shirt' }), ['Linen Shirt'])
  assert.deepEqual(matchedNames({ search: '  LiNeN ' }), [
    'Linen Shirt',
    'Linen Trousers',
  ])
  assert.deepEqual(matchedNames({ search: '.*' }), [])
})

test('builds sorted, unique options from the catalogue', () => {
  assert.deepEqual(catalogueOptions(products), {
    category: ['Samples', 'Shirts', 'Trousers'],
    size: ['L', 'M', 'S'],
    colour: ['Blue', 'White'],
  })
})

test('filters independently by category, size, and colour', () => {
  assert.deepEqual(matchedNames({ category: 'Shirts' }), [
    'Linen Shirt',
    'Cotton Shirt',
  ])
  assert.deepEqual(matchedNames({ size: 'L' }), [
    'Linen Shirt',
    'Linen Trousers',
  ])
  assert.deepEqual(matchedNames({ colour: 'Blue' }), [
    'Linen Shirt',
    'Linen Trousers',
  ])
})

test('combines multiple filters and search, including combinations with no matches', () => {
  const filters = {
    category: 'Shirts',
    size: 'M',
    colour: 'Blue',
    maxPrice: '500',
  }
  assert.deepEqual(matchedNames(filters), ['Linen Shirt'])
  assert.deepEqual(matchedNames({ ...filters, search: 'linen' }), [
    'Linen Shirt',
  ])
  assert.deepEqual(matchedNames({ ...filters, search: 'cotton' }), [])
  assert.deepEqual(matchedNames({ ...filters, colour: 'White' }), [])
})

test('applies inclusive and optional price limits, including zero', () => {
  assert.deepEqual(matchedNames({ minPrice: '499.50', maxPrice: '499.50' }), [
    'Linen Shirt',
  ])
  assert.deepEqual(matchedNames({ minPrice: '650' }), ['Linen Trousers'])
  assert.deepEqual(matchedNames({ maxPrice: '0' }), ['Free Sample'])
  assert.deepEqual(matchedNames({ maxPrice: '350' }), [
    'Cotton Shirt',
    'Free Sample',
  ])
})

test('reports malformed, negative, non-finite, and reversed price ranges', () => {
  for (const value of [
    '-10',
    'not a price',
    'Infinity',
    '0x10',
    '9'.repeat(400),
  ]) {
    assert.match(
      query({ minPrice: value }).priceError,
      /valid non-negative price/,
    )
  }
  assert.match(
    query({ minPrice: '500', maxPrice: '100' }).priceError,
    /Minimum price/,
  )
})

test('preserves other filters on change and restores the catalogue on clear', () => {
  const original = new URLSearchParams('category=Shirts&source=home')
  const combined = updateFilters(original, { search: 'linen', maxPrice: '550' })
  assert.deepEqual(filterCatalogue(products, readFilters(combined)).matches, [
    products[0],
  ])
  assert.equal(original.get('search'), null)
  assert.equal(updateFilters(combined, { category: '' }).has('category'), false)
  const cleared = updateFilters(combined)
  assert.equal(cleared.toString(), 'source=home')
  assert.deepEqual(
    filterCatalogue(products, readFilters(cleared)).matches,
    products,
  )
})
