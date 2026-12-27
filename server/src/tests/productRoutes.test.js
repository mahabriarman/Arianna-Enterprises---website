import { test, before, after, mock } from 'node:test'
import assert from 'node:assert/strict'
import app from '../app.js'
import User from '../models/User.js'
import Product from '../models/Product.js'
import { createAuthToken } from '../utils/auth.js'

const admin = new User({ role: 'admin' })
const customer = new User({ role: 'customer' })
const shirt = {
  name: ' Shirt ',
  description: 'Cotton',
  category: 'Tops',
  price: 499,
  sizes: [' M '],
  colours: ['Blue'],
  stock: 2,
  imageUrl: 'https://example.com/shirt.jpg',
}
const records = new Map()
let server

before(async () => {
  mock.method(User, 'findById', (id) => ({
    select: async () => (id === admin.id ? admin : customer),
  }))
  // Stub only the collection so Mongoose still casts queries and runs validators.
  const collection = Product.collection
  mock.method(collection, 'insertOne', async (doc) => {
    records.set(String(doc._id), doc)
    return { insertedId: doc._id }
  })
  mock.method(collection, 'find', () => ({
    toArray: async () => Array.from(records.values()),
  }))
  mock.method(
    collection,
    'findOne',
    async ({ _id }) => records.get(String(_id)) ?? null,
  )
  mock.method(
    collection,
    'findOneAndUpdate',
    async ({ _id }, update, options) => {
      assert.equal(options.returnDocument, 'after')
      const doc = records.get(String(_id))
      return doc ? Object.assign(doc, update.$set) : null
    },
  )
  mock.method(collection, 'findOneAndDelete', async ({ _id }) => {
    const doc = records.get(String(_id))
    records.delete(String(_id))
    return doc ?? null
  })
  server = app.listen(0, '127.0.0.1')
  await new Promise((resolve) => server.once('listening', resolve))
})
after(() => {
  mock.restoreAll()
  server.close()
})

async function request(
  method,
  status,
  path = '',
  body,
  user = admin,
  base = '/api/products',
) {
  const response = await fetch(
    'http://127.0.0.1:' + server.address().port + base + path,
    {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(user && { Authorization: 'Bearer ' + createAuthToken(user) }),
      },
      body: method === 'GET' ? undefined : JSON.stringify(body),
    },
  )
  const result = await response.json()
  assert.equal(response.status, status, result.message)
  assert.equal(result.success, status < 400)
  return result.data
}

test('all product operations require an authenticated admin', async () => {
  const item = '/' + admin.id
  for (const base of ['/api/products', '/api/v1/products']) {
    for (const [method, path] of [
      ['POST', ''],
      ['GET', ''],
      ['GET', item],
      ['PUT', item],
      ['DELETE', item],
    ]) {
      await request(method, 401, path, undefined, null, base)
      await request(method, 403, path, undefined, customer, base)
    }
  }
})

test('admin can create, read, update and delete through both route prefixes', async () => {
  assert.deepEqual((await request('GET', 200)).products, [])
  const { product } = await request('POST', 201, '', shirt)
  const path = '/' + product._id
  assert.equal(product.name, 'Shirt')
  assert.deepEqual(product.sizes, ['M'])
  assert.equal(product.isActive, true)
  assert.equal(
    (await request('GET', 200, '', undefined, admin, '/api/v1/products'))
      .products.length,
    1,
  )
  for (const patch of [
    { price: -1 },
    { stock: 1.5 },
    { name: ' ' },
    { sizes: [] },
    { colours: [' '] },
    { imageUrl: 'bad' },
    { $set: { stock: 0 } },
  ])
    await request('PUT', 400, path, patch)
  assert.equal((await request('GET', 200, path)).product.stock, 2)
  await request('PUT', 200, path, { price: 0 })
  await request('PUT', 200, path, { stock: 0, isActive: false })
  const updated = (await request('GET', 200, path)).product
  assert.equal(updated.price, 0)
  assert.equal(updated.stock, 0)
  assert.equal(updated.isActive, false)
  await request('DELETE', 200, path)
  assert.deepEqual((await request('GET', 200)).products, [])
})

test('invalid and missing IDs return distinct errors', async () => {
  for (const method of ['GET', 'PUT', 'DELETE']) {
    await request(method, 400, '/bad', shirt)
    await request(method, 404, '/' + admin.id, shirt)
  }
})

test('rejects malformed creates before saving', async () => {
  for (const change of [
    { name: undefined },
    { name: ' ' },
    { price: -1 },
    { price: '12' },
    { price: null },
    { stock: undefined },
    { stock: -1 },
    { stock: 0.1 },
    { stock: false },
    { sizes: 'M' },
    { colours: [1] },
    { imageUrl: 'file:///tmp' },
    { isActive: 'yes' },
    { role: 'admin' },
  ])
    await request('POST', 400, '', { ...shirt, ...change })
  for (const body of [[], {}, undefined]) await request('POST', 400, '', body)
})
