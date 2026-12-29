import { after, before, beforeEach, mock, test } from 'node:test'
import assert from 'node:assert/strict'
import app from '../app.js'
import Cart from '../models/Cart.js'
import User from '../models/User.js'
import Product from '../models/Product.js'
import { createAuthToken } from '../utils/auth.js'

const customer = new User({ role: 'customer' })
const other = new User({ role: 'customer' })
const admin = new User({ role: 'admin' })
const shirt = new Product({
  name: 'Shirt',
  sizes: ['M', 'L'],
  colours: ['Blue', 'Red'],
  price: 29.95,
  stock: 5,
})
const item = { productId: shirt.id, size: 'M', colour: 'Blue', quantity: 1 }
const records = new Map()
let server
let deleted = false

before(async () => {
  mock.method(User, 'findById', (id) => ({
    select: async () => [customer, other, admin].find((u) => u.id === id),
  }))
  mock.method(Product, 'find', async (query) =>
    !deleted &&
    shirt.isActive === query.isActive &&
    query._id.$in.some((id) => shirt._id.equals(id))
      ? [shirt]
      : [],
  )
  // Simulate independent reads, the unique user index and version-checked writes.
  mock.method(Cart, 'findOne', async ({ user }) => {
    const snapshot = records.get(user)
    await new Promise((resolve) => setTimeout(resolve, 8))
    return snapshot ? Cart.hydrate(snapshot) : null
  })
  mock.method(Cart.prototype, 'save', async function () {
    await this.validate()
    const key = String(this.user)
    const saved = records.get(key)
    if (this.isNew && saved) throw Object.assign(new Error(), { code: 11000 })
    if (saved && this.__v !== saved.__v)
      throw Object.assign(new Error(), { name: 'VersionError' })
    this.__v = (saved?.__v ?? -1) + 1
    records.set(key, this.toObject())
  })
  server = app.listen(0, '127.0.0.1')
  await new Promise((resolve) => server.once('listening', resolve))
})
beforeEach(() => {
  records.clear()
  shirt.stock = 5
  shirt.isActive = true
  deleted = false
})
after(() => {
  mock.restoreAll()
  server.close()
})

async function request(
  method,
  path = '',
  body,
  status = 200,
  user = customer,
  base = '/api/cart',
) {
  const response = await fetch(
    'http://127.0.0.1:' + server.address().port + base + path,
    {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(user && { Authorization: 'Bearer ' + createAuthToken(user) }),
      },
      body: JSON.stringify(body),
    },
  )
  const result = await response.json()
  assert.equal(response.status, status, result.message)
  return result.data?.cart
}
const add = (fields = {}, status = 200) =>
  request('POST', '/items', { ...item, ...fields }, status)

test('all cart operations require customers on both prefixes', async () => {
  for (const base of ['/api/cart', '/api/v1/cart']) {
    for (const [method, path] of [
      ['GET', ''],
      ['POST', '/items'],
      ['PUT', '/items/' + shirt.id],
      ['DELETE', '/items/' + shirt.id],
      ['DELETE', ''],
    ]) {
      await request(method, path, undefined, 401, null, base)
      await request(method, path, undefined, 403, admin, base)
    }
  }
})
test('cart ownership comes only from the session', async () => {
  const cart = await add()
  const path = '/items/' + cart.items[0]._id
  assert.deepEqual((await request('GET', '', undefined, 200, other)).items, [])
  await request('PUT', path, { quantity: 2 }, 404, other)
  await request('DELETE', path, undefined, 404, other)
  await request('DELETE', '', undefined, 200, other)
  assert.deepEqual(
    await request('GET', '', undefined, 200, customer, '/api/v1/cart'),
    cart,
  )
})
test('merge matching variants and enforce combined stock on add and update', async () => {
  await add()
  await add()
  await add({ size: 'L' })
  const cart = await add({ colour: 'Red', quantity: 2 })
  assert.equal(cart.items.length, 3)
  assert.equal(cart.items[0].quantity, 2)
  assert.equal(cart.totalQuantity, 5)
  assert.equal(cart.subtotal, 149.75)
  assert.equal(cart.items[0].subtotal, 59.9)
  assert.equal(shirt.stock, 5)
  await add({ size: 'L' }, 409)
  const path = '/items/' + cart.items[0]._id
  await request('PUT', path, { quantity: 3 }, 409)
  assert.equal((await request('PUT', path, { quantity: 1 })).totalQuantity, 4)
  assert.equal((await request('DELETE', path)).totalQuantity, 3)
  assert.deepEqual(await request('DELETE'), {
    items: [],
    subtotal: 0,
    totalQuantity: 0,
  })
})
test('invalid ids, variants, quantities and supplied prices or identity are rejected', async () => {
  for (const change of [
    { productId: 'x' },
    { size: 'XS' },
    { colour: 'Black' },
    { quantity: 6 },
    { price: 0 },
    { subtotal: 0 },
    { user: other.id },
    { userId: other.id },
  ]) {
    await add(change, change.quantity === 6 ? 409 : 400)
  }
  await add({ productId: other.id }, 404)
  const cart = await add()
  const path = '/items/' + cart.items[0]._id
  for (const quantity of [
    undefined,
    0,
    -1,
    1.2,
    '1',
    null,
    Number.MAX_SAFE_INTEGER + 1,
  ]) {
    await add({ quantity }, 400)
    await request('PUT', path, { quantity }, 400)
  }
  await request('PUT', path, { quantity: 2, price: 1 }, 400)
  await request('DELETE', '/items/bad', undefined, 400)
})
for (const state of ['deleted', 'inactive', 'sold out']) {
  test(state + ' products are unavailable but removable', async () => {
    const cart = await add()
    if (state === 'deleted') deleted = true
    if (state === 'inactive') shirt.isActive = false
    if (state === 'sold out') shirt.stock = 0
    const result = await request('GET')
    assert.equal(result.items[0].available, false)
    assert.equal(result.subtotal, 0)
    await add({}, state === 'sold out' ? 409 : 404)
    const path = '/items/' + cart.items[0]._id
    await request('PUT', path, { quantity: 2 }, 409)
    assert.equal((await request('DELETE', path)).items.length, 0)
  })
}
test('concurrent creation and updates preserve additions and respect stock', async () => {
  assert.equal(Cart.schema.options.optimisticConcurrency, true)
  assert.equal(Cart.schema.path('user').options.unique, true)
  await Promise.all([add(), add(), add({ colour: 'Red' })])
  assert.equal(records.size, 1)
  assert.equal((await request('GET')).totalQuantity, 3)
  await Promise.all([add(), add({ size: 'L' })])
  assert.equal((await request('GET')).totalQuantity, 5)
  await add({}, 409)
})
