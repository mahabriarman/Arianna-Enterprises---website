import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { after, before, test, mock } from 'node:test'
import mongoose from 'mongoose'
import app from '../../app.js'
import { createAuthToken } from '../../utils/auth.js'
import Cart from '../cart/Cart.js'
import Product from '../products/Product.js'
import User from '../users/User.js'
import Order from './Order.js'

const uri = process.env.ORDER_TEST_MONGODB_URI
const options = {
  skip:
    !uri &&
    'Set ORDER_TEST_MONGODB_URI to a local replica set to run checkout integration tests.',
}
const dbName = 'arianna_checkout_test_' + new mongoose.Types.ObjectId()
let server
let owner
let other
let admin

before(async () => {
  if (!uri) return
  assert.match(uri, /^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\//)
  await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 5000 })
  const hello = await mongoose.connection.db.admin().command({ hello: 1 })
  assert.ok(hello.setName, 'Checkout integration requires a replica set.')
  await Promise.all([Order.init(), Cart.init(), Product.init(), User.init()])
  const address = {
    line1: '12 Cotton Lane',
    city: 'Mumbai',
    state: 'Maharashtra',
    postalCode: '400001',
    country: 'India',
    isDefault: true,
  }
  ;[owner, other, admin] = await User.create([
    {
      name: 'Owner',
      email: 'owner@example.test',
      password: 'fixture-password',
      addresses: [address],
    },
    {
      name: 'Other',
      email: 'other@example.test',
      password: 'fixture-password',
      addresses: [address],
    },
    {
      name: 'Admin',
      email: 'admin@example.test',
      password: 'fixture-password',
      role: 'admin',
    },
  ])
  server = app.listen(0, '127.0.0.1')
  await new Promise((resolve) => server.once('listening', resolve))
})

after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve))
  try {
    if (mongoose.connection.name === dbName)
      await mongoose.connection.dropDatabase()
  } finally {
    if (uri) await mongoose.disconnect()
  }
})

async function request(
  path,
  { user = owner, method = 'GET', body, key, prefix = '/api', token } = {},
) {
  const response = await fetch(
    'http://127.0.0.1:' + server.address().port + prefix + path,
    {
      method,
      headers: {
        ...((token || user) && {
          Authorization: 'Bearer ' + (token ?? createAuthToken(user)),
        }),
        ...(body && { 'Content-Type': 'application/json' }),
        ...(key && { 'Idempotency-Key': key }),
      },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    },
  )
  return { http: response.status, ...(await response.json()) }
}

async function fixture({ stock = 5, quantity = 2, secondQuantity = 1 } = {}) {
  await Cart.deleteMany({ user: { $in: [owner._id, other._id] } })
  const product = await Product.create({
    name: 'Linen shirt',
    description: 'Fixture',
    category: 'Shirts',
    price: 29.955,
    stock,
    sizes: ['M', 'L'],
    colours: ['Blue', 'White'],
    imageUrl: 'https://example.test/shirt.jpg',
  })
  const makeItem = (size, colour, quantity) => ({
    product: product._id,
    size,
    colour,
    quantity,
  })
  const cart = await Cart.create({
    user: owner._id,
    items: [
      makeItem('M', 'Blue', quantity),
      ...(secondQuantity ? [makeItem('L', 'White', secondQuantity)] : []),
    ],
  })
  return { product, cart, makeItem }
}

async function review(user = owner) {
  const result = await request('/cart', { user })
  assert.equal(result.http, 200, result.message)
  return {
    addressId: user.addresses[0].id,
    checkoutToken: result.data.cart.checkoutToken,
  }
}

function checkout(body, opts = {}) {
  return request('/orders', {
    method: 'POST',
    key: randomUUID(),
    body,
    ...opts,
  })
}

test(
  'creates one Pending order, calculates paise, snapshots data, and exposes it through existing history and admin APIs',
  options,
  async () => {
    const { product, cart } = await fixture()
    const body = await review()
    const key = randomUUID()
    const placed = await checkout(body, { key, prefix: '/api/v1' })
    assert.equal(placed.http, 201, placed.message)
    const { order } = placed.data
    assert.equal(order.totalAmount, 89.88)
    assert.equal(order.status, 'Pending')
    assert.equal((await Product.findById(product.id)).stock, 2)
    assert.equal((await Cart.findById(cart.id)).items.length, 0)

    const replay = await checkout(body, { key })
    assert.equal(replay.http, 201)
    assert.equal(replay.data.order._id, order._id)
    assert.equal(
      (await checkout({ ...body, addressId: other.addresses[0].id }, { key }))
        .code,
      'CHECKOUT_KEY_REUSED',
    )
    assert.equal(
      (await request('/orders/' + order._id, { user: other })).http,
      404,
    )
    const customer = (await request('/orders/' + order._id)).data.order
    assert.match(customer.deliveryAddress, /12 Cotton Lane/)
    assert.deepEqual(
      customer.products.map((line) => line.price),
      [29.96, 29.96],
    )
    assert.ok(
      (await request('/orders/my-orders')).data.orders.some(
        ({ _id }) => _id === order._id,
      ),
    )
    assert.ok(
      (await request('/admin/orders', { user: admin })).data.orders.some(
        ({ _id }) => _id === order._id,
      ),
    )
    const detail = (
      await request('/admin/orders/' + order._id, { user: admin })
    ).data.order
    assert.equal(detail.customer.email, owner.email)
    assert.equal(detail.deliveryAddress, customer.deliveryAddress)

    const staleEdit = await fetch(
      'http://127.0.0.1:' +
        server.address().port +
        '/api/products/' +
        product.id,
      {
        method: 'PUT',
        headers: {
          Authorization: 'Bearer ' + createAuthToken(admin),
          'Content-Type': 'application/json',
          'X-Expected-Stock': String(product.stock),
        },
        body: JSON.stringify({ stock: 12 }),
      },
    )
    assert.equal(staleEdit.status, 409)
    assert.equal((await Product.findById(product.id)).stock, 2)
    await Product.deleteOne({ _id: product.id })
    await User.updateOne(
      { _id: owner.id },
      { $set: { 'addresses.0.line1': 'Changed address' } },
    )
    const historical = (await request('/orders/' + order._id)).data.order
    assert.equal(historical.products[0].price, 29.96)
    assert.equal(historical.products[0].name, product.name)
    const summary = (await request('/orders/my-orders')).data.orders.find(
      (item) => item._id === order._id,
    )
    assert.equal(summary.products[0].name, product.name)
    assert.equal(historical.products[0].imageUrl, product.imageUrl)
    assert.deepEqual(
      (await request('/admin/orders/' + order._id, { user: admin })).data.order
        .products,
      historical.products,
    )
    assert.match(historical.deliveryAddress, /12 Cotton Lane/)
  },
)

test(
  'rejects unauthenticated requests, admin accounts, invalid addresses, manipulated payloads and empty carts',
  options,
  async () => {
    const { cart } = await fixture()
    const body = await review()
    assert.equal((await checkout(body, { user: null })).http, 401)
    assert.equal((await checkout(body, { user: admin })).http, 403)
    for (const fields of [
      { totalAmount: 1 },
      { status: 'Delivered' },
      { user: other.id },
      { addressId: 'invalid' },
    ]) {
      assert.equal((await checkout({ ...body, ...fields })).http, 400)
    }
    assert.equal(
      (await checkout({ ...body, addressId: other.addresses[0].id })).code,
      'INVALID_DELIVERY_ADDRESS',
    )
    await Cart.updateOne({ _id: cart._id }, { $set: { items: [] } })
    assert.equal((await checkout(body)).code, 'EMPTY_CART')
  },
)

test(
  'rejects combined stock shortages, invalid variants, inactive or missing products and changed prices',
  options,
  async () => {
    for (const mode of ['stock', 'variant', 'inactive', 'missing', 'price']) {
      const { cart, product } = await fixture()
      const body = await review()
      if (mode === 'missing') await Product.deleteOne({ _id: product.id })
      else
        await Product.updateOne(
          { _id: product.id },
          {
            $set: {
              stock: { stock: 2 },
              variant: { sizes: ['S'] },
              inactive: { isActive: false },
              price: { price: 30 },
            }[mode],
          },
        )
      const result = await checkout(body)
      assert.equal(result.http, 409, mode + ' ' + result.message)
      assert.equal(
        result.code,
        {
          stock: 'STOCK_LIMIT',
          variant: 'PRODUCT_UNAVAILABLE',
          inactive: 'PRODUCT_UNAVAILABLE',
          missing: 'PRODUCT_UNAVAILABLE',
          price: 'CART_CHANGED',
        }[mode],
      )
      assert.equal((await Cart.findById(cart.id)).items.length, 2)
      assert.equal(
        await Order.countDocuments({ 'products.product': product._id }),
        0,
      )
    }
  },
)

test(
  'concurrent retries place one order and cancellation restores its stock exactly once',
  options,
  async () => {
    const { product } = await fixture()
    const body = await review()
    const key = randomUUID()
    const orders = await Promise.all([
      checkout(body, { key }),
      checkout(body, { key }),
    ])
    assert.deepEqual(
      orders.map(({ http }) => http),
      [201, 201],
    )
    const orderId = orders[0].data.order._id
    assert.equal(orders[1].data.order._id, orderId)
    assert.equal((await Product.findById(product.id)).stock, 2)
    const cancel = () =>
      request('/admin/orders/' + orderId + '/status', {
        user: admin,
        method: 'PATCH',
        body: { status: 'Cancelled' },
      })
    const cancellations = await Promise.all([cancel(), cancel()])
    assert.deepEqual(cancellations.map(({ http }) => http).sort(), [200, 409])
    assert.equal((await Product.findById(product.id)).stock, 5)
  },
)

test('competing carts cannot oversell a product', options, async () => {
  const { product, makeItem } = await fixture({ stock: 3 })
  await Cart.create({ user: other.id, items: [makeItem('L', 'Blue', 3)] })
  const [first, second] = await Promise.all([review(owner), review(other)])
  const results = await Promise.all([
    checkout(first),
    checkout(second, { user: other }),
  ])
  assert.deepEqual(results.map(({ http }) => http).sort(), [201, 409])
  assert.equal((await Product.findById(product.id)).stock, 0)
  const failedUser = results[0].http === 409 ? owner : other
  assert.ok((await Cart.findOne({ user: failedUser.id })).items.length)
})

test(
  'rejects a concurrent cart edit and rolls back a late checkout write failure',
  options,
  async () => {
    const { product, cart } = await fixture()
    const body = await review()
    const updateOne = Product.updateOne
    let edited = false
    const update = mock.method(Product, 'updateOne', async function (...args) {
      if (!edited) {
        edited = true
        await Cart.updateOne(
          { _id: cart._id },
          { $set: { 'items.0.quantity': 1 }, $inc: { __v: 1 } },
        )
      }
      return updateOne.apply(this, args)
    })
    try {
      assert.equal((await checkout(body)).code, 'CART_CHANGED')
    } finally {
      update.mock.restore()
    }
    assert.equal((await Cart.findById(cart.id)).items[0].quantity, 1)

    const reviewed = await review()
    const save = mock.method(Cart.prototype, 'save', async () => {
      throw new Error('Injected final cart write failure')
    })
    try {
      assert.equal((await checkout(reviewed)).http, 500)
    } finally {
      save.mock.restore()
    }
    assert.equal(
      await Order.countDocuments({ 'products.product': product._id }),
      0,
    )
    assert.equal((await Cart.findById(cart.id)).items.length, 2)
    assert.equal((await Product.findById(product.id)).stock, 5)
  },
)

test(
  'registered shopper completes checkout and a bulk enquiry through authenticated HTTP endpoints',
  options,
  async () => {
    const credentials = {
      email: 'flow@example.test',
      password: 'local-fixture-password',
    }
    const auth = (path, body, token) =>
      request('/auth/' + path, {
        method: 'POST',
        prefix: '/api/v1',
        user: null,
        body,
        token,
      })
    const registered = await auth('register', {
      ...credentials,
      name: 'Flow Customer',
    })
    assert.equal(registered.http, 201, registered.message)
    const login = await auth('login', credentials)
    assert.equal(login.http, 200)
    const token = login.data.token
    const customer = (path, method = 'GET', body, key) =>
      request(path, { method, body, key, token })
    const { product } = await fixture()
    assert.ok(
      (await customer('/products')).data.products.some(
        (item) => item._id === product.id,
      ),
    )
    assert.equal(
      (await customer('/products/' + product.id)).data.product.name,
      product.name,
    )
    const address = await customer('/users/addresses', 'POST', {
      line1: '12 Cotton Lane',
      city: 'Mumbai',
      state: 'Maharashtra',
      country: 'India',
      postalCode: '400001',
    })
    assert.equal(address.http, 201, address.message)
    assert.equal(address.data.address.isDefault, true)
    const added = await customer('/cart/items', 'POST', {
      productId: product.id,
      quantity: 1,
      size: 'M',
      colour: 'Blue',
    })
    assert.equal(added.data.cart.totalQuantity, 1)
    const reloaded = (await customer('/cart')).data.cart
    assert.equal(reloaded.totalQuantity, 1)
    const placed = await customer(
      '/orders',
      'POST',
      {
        checkoutToken: reloaded.checkoutToken,
        addressId: address.data.address._id,
      },
      randomUUID(),
    )
    assert.equal(placed.http, 201, placed.message)
    assert.equal((await customer('/cart')).data.cart.totalQuantity, 0)
    const id = placed.data.order._id
    assert.equal((await customer('/orders/my-orders')).data.orders[0]._id, id)
    assert.equal(
      (await customer('/orders/' + id)).data.order.products[0].name,
      product.name,
    )
    assert.equal(
      (
        await request('/admin/orders/' + id + '/status', {
          user: admin,
          method: 'PATCH',
          body: { status: 'Confirmed' },
        })
      ).http,
      200,
    )
    const enquiry = await customer('/bulk-orders', 'POST', {
      name: 'Flow Customer',
      email: credentials.email,
      phone: '1234567890',
      productId: product.id,
      quantity: 20,
      sizeRequirements: 'M',
      colourRequirements: 'Blue',
    })
    assert.equal(enquiry.http, 201, enquiry.message)
    assert.ok(
      (await request('/admin/bulk-orders', { user: admin })).data.requests.some(
        (item) => item._id === enquiry.data.request._id,
      ),
    )
    assert.equal((await Product.findById(product.id)).stock, product.stock - 1)
    assert.equal((await customer('/orders/my-orders')).data.orders.length, 1)
    assert.equal((await auth('logout', undefined, token)).http, 200)
    assert.equal((await customer('/cart')).code, 'SESSION_EXPIRED')
  },
)
