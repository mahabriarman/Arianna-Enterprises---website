import { after, before, mock, test } from 'node:test'
import assert from 'node:assert/strict'
import { Types } from 'mongoose'
import app from '../../app.js'
import { createAuthToken } from '../../utils/auth.js'
import User from '../users/User.js'
import Product from '../products/Product.js'
import Order from './Order.js'

const admin = new User({ role: 'admin' })
const first = new User({
  name: 'First Customer',
  email: 'first+orders@example.test',
  phone: '+91 1234567890',
  password: 'fixture-password-hash',
  tokenVersion: 2,
  addresses: [{ line1: 'Current address' }],
})
const second = new User({ name: 'Other Customer', email: 'other@example.test' })
const users = [admin, first, second]
const product = new Product({
  name: 'Shirt',
  imageUrl: 'https://example.test/shirt.jpg',
  price: 999,
})
const records = [
  [first, 'Delivered', 1],
  [second, 'Pending', 2],
  [first, 'Pending', 3],
].map(([user, status, day]) =>
  new Order({
    user: user._id,
    status,
    createdAt: new Date(Date.UTC(2026, 0, day)),
    products: [
      {
        product: product._id,
        size: 'M',
        colour: 'Blue',
        quantity: 2,
        price: 199.5,
      },
    ],
    totalAmount: 399,
    deliveryAddress: 'Stored address',
  }).toObject(),
)
const ids = records.map((record) => String(record._id))
let server

function copyOrder(order) {
  // Population mutates plain query results. Return fresh documents as the driver does.
  return { ...order, products: order.products.map((item) => ({ ...item })) }
}

before(async () => {
  mock.method(User, 'findById', (id) => ({
    select: async () => users.find((user) => user._id.equals(id)),
  }))
  mock.method(User.collection, 'distinct', async (key, { email }) => {
    assert.equal(key, '_id')
    return users
      .filter((user) => user.email && email.test(user.email))
      .map((user) => user._id)
  })
  mock.method(User.collection, 'find', ({ _id }, { projection }) => ({
    toArray: async () => {
      assert.deepEqual(
        Object.keys(projection).sort(),
        projection.phone ? ['email', 'name', 'phone'] : ['email', 'name'],
      )
      return users
        .filter((user) => _id.$in.some((id) => user._id.equals(id)))
        .map((user) => user.toObject())
    },
  }))
  mock.method(Order.collection, 'find', (filter, { sort }) => ({
    toArray: async () => {
      assert.deepEqual(sort, { createdAt: -1, _id: -1 })
      return records
        .filter(
          (order) =>
            (!filter._id || order._id.equals(filter._id)) &&
            (!filter.status || order.status === filter.status) &&
            (!filter.$or ||
              filter.$or.some((branch) =>
                branch.user
                  ? branch.user.$in.some((id) => order.user.equals(id))
                  : branch['customerSnapshot.email'].test(
                      order.customerSnapshot?.email ?? '',
                    ),
              )),
        )
        .sort((a, b) => b.createdAt - a.createdAt)
        .map(copyOrder)
    },
  }))
  mock.method(Order.collection, 'findOne', async ({ _id }) => {
    const order = records.find((record) => record._id.equals(_id))
    return order ? copyOrder(order) : null
  })
  mock.method(Product.collection, 'find', () => ({
    toArray: async () => [product.toObject()],
  }))
  server = app.listen(0, '127.0.0.1')
  await new Promise((resolve) => server.once('listening', resolve))
})

after(async () => {
  mock.restoreAll()
  if (server) await new Promise((resolve) => server.close(resolve))
})

async function request(
  path,
  expected,
  user = admin,
  prefix = '/api/admin/orders',
) {
  const response = await fetch(
    'http://127.0.0.1:' + server.address().port + prefix + path,
    {
      headers: user ? { Authorization: 'Bearer ' + createAuthToken(user) } : {},
    },
  )
  const body = await response.json()
  assert.equal(response.status, expected, body.message)
  assert.equal(response.headers.get('cache-control'), 'private, no-store')
  return body
}

test('requires authentication and admin authorization on both endpoints and prefixes', async () => {
  for (const prefix of ['/api/admin/orders', '/api/v1/admin/orders']) {
    for (const path of ['', '/' + ids[0]]) {
      await request(path, 200, admin, prefix)
      assert.equal(
        (await request(path, 401, null, prefix)).code,
        'AUTHENTICATION_REQUIRED',
      )
      assert.equal(
        (await request(path, 403, first, prefix)).code,
        'ADMIN_ACCESS_REQUIRED',
      )
    }
  }
})

test('lists all orders newest first with model statuses and limited customer fields', async () => {
  const { data } = await request('', 200)
  assert.deepEqual(
    data.orders.map(({ _id }) => _id),
    ids.toReversed(),
  )
  assert.deepEqual(data.statuses, [
    'Pending',
    'Confirmed',
    'Processing',
    'Shipped',
    'Delivered',
    'Cancelled',
  ])
  assert.deepEqual(data.orders.at(-1), {
    _id: ids[0],
    createdAt: records[0].createdAt.toISOString(),
    status: 'Delivered',
    totalAmount: 399,
    customer: { name: first.name, email: first.email },
  })
})

test('supports exact order IDs, literal case-insensitive email search, and combined status filters', async () => {
  const found = async (params) =>
    (await request('?' + new URLSearchParams(params), 200)).data.orders.map(
      ({ _id }) => _id,
    )
  assert.deepEqual(await found({ search: ids[0].toUpperCase() }), [ids[0]])
  assert.deepEqual(await found({ search: ' FIRST+ORDERS ' }), [ids[2], ids[0]])
  assert.deepEqual(await found({ status: 'Pending' }), [ids[2], ids[1]])
  assert.deepEqual(await found({ search: 'first+', status: 'Delivered' }), [
    ids[0],
  ])
  assert.deepEqual(await found({ search: ids[0], status: 'Pending' }), [])
  assert.deepEqual(await found({ search: '.*' }), [])
})

test('returns stored details, variants and prices with only necessary customer fields', async () => {
  const {
    data: { order },
  } = await request('/' + ids[0], 200)
  assert.equal(order.totalAmount, 399)
  assert.equal(order.deliveryAddress, 'Stored address')
  assert.deepEqual(order.customer, {
    name: first.name,
    email: first.email,
    phone: first.phone,
  })
  assert.deepEqual(order.products, [
    {
      name: product.name,
      imageUrl: product.imageUrl,
      size: 'M',
      colour: 'Blue',
      quantity: 2,
      price: 199.5,
    },
  ])
})

test('rejects invalid filters and distinguishes invalid IDs from missing orders', async () => {
  for (const query of [
    'search=a&search=b',
    'search%5B%24ne%5D=a',
    'status=Unknown',
    'status=Pending&status=Shipped',
    'search=%00',
    'search=' + 'a'.repeat(255),
  ]) {
    assert.equal((await request('?' + query, 400)).code, 'INVALID_ORDER_FILTER')
  }
  assert.equal((await request('/invalid', 400)).code, 'INVALID_ID')
  assert.equal(
    (await request('/' + new Types.ObjectId(), 404)).code,
    'ORDER_NOT_FOUND',
  )
})
