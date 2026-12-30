import { after, before, mock, test } from 'node:test'
import assert from 'node:assert/strict'
import { Types } from 'mongoose'
import app from '../../app.js'
import { createAuthToken } from '../../utils/auth.js'
import User from '../users/User.js'
import Product from '../products/Product.js'
import Order from './Order.js'

const owner = new User({ role: 'customer' })
const other = new User({ role: 'customer' })
const empty = new User({ role: 'customer' })
const admin = new User({ role: 'admin' })
const customers = new Map(
  [owner, other, empty, admin].map((user) => [user.id, user]),
)
const statuses = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
]
const product = new Product({
  name: 'Cotton Shirt',
  imageUrl: 'https://example.test/shirt.jpg',
  price: 999,
})
const removedProduct = new Types.ObjectId()
const deliveryAddress = '12 Cotton Lane\nMumbai, 400001'

function fixture(user, status, day) {
  return new Order({
    user: user._id,
    products: [
      {
        product: product._id,
        size: 'M',
        colour: 'Blue',
        quantity: 2,
        price: 249.5,
      },
      {
        product: removedProduct,
        size: 'L',
        colour: 'Black',
        quantity: 1,
        price: 99,
      },
    ],
    status,
    totalAmount: 598,
    deliveryAddress,
    createdAt: new Date(Date.UTC(2026, 0, day)),
  }).toObject()
}

const orders = statuses.map((status, index) =>
  fixture(owner, status, index + 1),
)
const otherOrder = fixture(other, 'Pending', 10)
const records = [...orders, otherOrder]
let server

before(async () => {
  mock.method(User, 'findById', (id) => ({
    select: async () => customers.get(id),
  }))
  mock.method(Order.collection, 'find', ({ user }, { sort }) => ({
    toArray: async () => {
      assert.equal(sort.createdAt, -1)
      assert.equal(sort._id, -1)
      return records
        .filter((order) => order.user.equals(user))
        .sort((a, b) => b.createdAt - a.createdAt)
    },
  }))
  mock.method(
    Order.collection,
    'findOne',
    async ({ _id, user }) =>
      records.find(
        (order) => order._id.equals(_id) && order.user.equals(user),
      ) ?? null,
  )
  mock.method(Product.collection, 'find', ({ _id }) => ({
    toArray: async () =>
      _id.$in.some((id) => product._id.equals(id)) ? [product.toObject()] : [],
  }))
  server = app.listen(0, '127.0.0.1')
  await new Promise((resolve) => server.once('listening', resolve))
})

after(async () => {
  mock.restoreAll()
  if (server) await new Promise((resolve) => server.close(resolve))
})

async function request(path, expected, user = owner, base = '/api/orders') {
  const response = await fetch(
    'http://127.0.0.1:' + server.address().port + base + path,
    {
      headers: user ? { Authorization: 'Bearer ' + createAuthToken(user) } : {},
    },
  )
  const body = await response.json()
  assert.equal(response.status, expected, body.message)
  assert.equal(body.success, expected === 200)
  assert.equal(response.headers.get('cache-control'), 'private, no-store')
  return body
}

test('both prefixes authenticate before serving either endpoint and require a customer', async () => {
  for (const base of ['/api/orders', '/api/v1/orders']) {
    for (const path of ['/my-orders', '/' + orders[0]._id]) {
      assert.equal(
        (await request(path, 401, null, base)).code,
        'AUTHENTICATION_REQUIRED',
      )
      assert.equal(
        (await request(path, 403, admin, base)).code,
        'CUSTOMER_REQUIRED',
      )
      await request(path, 200, owner, base)
    }
  }
})

test('lists only the signed-in customer’s orders, newest first, with every stored status', async () => {
  const { data } = await request('/my-orders?user=' + other.id, 200)
  const newestFirst = orders.toReversed()
  assert.deepEqual(
    data.orders.map((order) => order._id),
    newestFirst.map((order) => String(order._id)),
  )
  assert.deepEqual(
    data.orders.map((order) => order.status),
    statuses.toReversed(),
  )
  assert.equal(data.orders[0].totalAmount, 598)
  assert.equal(data.orders[0].createdAt, newestFirst[0].createdAt.toISOString())
  assert.deepEqual(data.orders[0].products, [
    { name: 'Cotton Shirt', quantity: 2 },
    { name: null, quantity: 1 },
  ])
  assert.equal(Object.hasOwn(data.orders[0], 'deliveryAddress'), false)
  assert.equal(Object.hasOwn(data.orders[0], 'user'), false)
})

test('returns an empty list for a customer without orders', async () => {
  assert.deepEqual((await request('/my-orders', 200, empty)).data.orders, [])
})

test('returns stored prices and delivery address, including lines for removed products', async () => {
  const { data } = await request('/' + orders[0]._id, 200)
  assert.deepEqual(data.order, {
    _id: String(orders[0]._id),
    createdAt: orders[0].createdAt.toISOString(),
    status: 'Pending',
    totalAmount: 598,
    deliveryAddress,
    products: [
      {
        name: 'Cotton Shirt',
        imageUrl: product.imageUrl,
        size: 'M',
        colour: 'Blue',
        quantity: 2,
        price: 249.5,
      },
      {
        name: null,
        imageUrl: null,
        size: 'L',
        colour: 'Black',
        quantity: 1,
        price: 99,
      },
    ],
  })
})

test('rejects invalid IDs and makes other customers’ orders indistinguishable from missing orders', async () => {
  assert.equal((await request('/invalid', 400)).code, 'INVALID_ID')
  const missing = await request('/' + new Types.ObjectId(), 404)
  const inaccessible = await request(
    '/' + otherOrder._id + '?userId=' + other.id,
    404,
  )
  assert.equal(missing.code, 'ORDER_NOT_FOUND')
  assert.equal(inaccessible.code, missing.code)
  assert.equal(inaccessible.message, missing.message)
})
