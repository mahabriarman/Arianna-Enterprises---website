import { after, before, beforeEach, mock, test } from 'node:test'
import assert from 'node:assert/strict'
import mongoose from 'mongoose'
import app from '../../app.js'
import Order from './Order.js'
import Cart from '../cart/Cart.js'
import User from '../users/User.js'
import Product from '../products/Product.js'
import { createAuthToken } from '../../utils/auth.js'

const customer = new User({
  name: 'Test Customer',
  email: 'customer@example.com',
  phone: '9876543210',
  role: 'customer',
})

const other = new User({
  name: 'Other Customer',
  email: 'other@example.com',
  role: 'customer',
})

const admin = new User({
  name: 'Admin User',
  email: 'admin@example.com',
  role: 'admin',
})

const address = {
  _id: new mongoose.Types.ObjectId(),
  label: 'Home',
  line1: '123 Test Street',
  line2: '',
  city: 'Prayagraj',
  state: 'Uttar Pradesh',
  postalCode: '211001',
  country: 'India',
  isDefault: true,
}

customer.addresses.push(address)

const shirt = new Product({
  name: 'Test Shirt',
  description: 'Test product',
  category: 'Shirts',
  price: 29.95,
  sizes: ['M', 'L'],
  colours: ['Blue', 'Red'],
  stock: 5,
})

let cartItems = []
let savedOrders = []
let server

before(async () => {
  mock.method(mongoose, 'startSession', async () => ({
    withTransaction: async (callback) => {
      await callback()
    },
    endSession: async () => {},
  }))

  mock.method(User, 'findById', (id) => {
    const user = [customer, other, admin].find((item) => item.id === String(id))

    return {
      select: async () => user,
      session: async () => user,
    }
  })

  mock.method(Cart, 'findOne', ({ user }) => ({
    session: async () => {
      if (String(user) !== customer.id) return null

      return {
        user: customer._id,
        items: cartItems.map((item) => ({ ...item })),
        save: async () => {
          cartItems = []
        },
      }
    },
  }))

  mock.method(Product, 'find', (query) => ({
    session: async () => {
      if (
        !shirt.isActive ||
        !query._id.$in.some((id) => String(id) === shirt.id)
      ) {
        return []
      }

      return [shirt]
    },
  }))

  mock.method(Product, 'updateOne', async (filter, update) => {
    if (
      String(filter._id) !== shirt.id ||
      !shirt.isActive ||
      shirt.stock < filter.stock.$gte
    ) {
      return { modifiedCount: 0 }
    }

    shirt.stock += update.$inc.stock

    return { modifiedCount: 1 }
  })

  mock.method(Order, 'create', async (documents) => {
    const order = new Order(documents[0])
    await order.validate()
    savedOrders.push(order)

    return [order]
  })

  mock.method(Order, 'findOne', (query) => ({
    populate: async () => {
      return (
        savedOrders.find(
          (order) =>
            order.id === String(query._id) &&
            order.user.toString() === String(query.user),
        ) ?? null
      )
    },
  }))

  server = app.listen(0, '127.0.0.1')

  await new Promise((resolve) => server.once('listening', resolve))
})

beforeEach(() => {
  cartItems = []
  savedOrders = []
  shirt.stock = 5
  shirt.isActive = true
})

after(() => {
  mock.restoreAll()
  server.close()
})

async function request(method, path = '', body, status = 200, user = customer) {
  const response = await fetch(
    `http://127.0.0.1:${server.address().port}/api/v1/orders${path}`,
    {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(user && {
          Authorization: `Bearer ${createAuthToken(user)}`,
        }),
      },
      ...(body !== undefined && {
        body: JSON.stringify(body),
      }),
    },
  )

  const result = await response.json()

  assert.equal(response.status, status, result.message)

  return result
}

test('customer can place an order using their cart and saved address', async () => {
  cartItems = [
    {
      product: shirt._id,
      quantity: 2,
      size: 'M',
      colour: 'Blue',
    },
  ]

  const result = await request(
    'POST',
    '',
    { addressId: address._id.toString() },
    201,
  )

  const order = result.data.order

  assert.equal(order.status, 'Pending')
  assert.equal(order.customer.name, customer.name)
  assert.equal(order.customer.email, customer.email)
  assert.equal(order.products.length, 1)
  assert.equal(order.products[0].quantity, 2)
  assert.equal(order.products[0].size, 'M')
  assert.equal(order.products[0].colour, 'Blue')
  assert.equal(order.products[0].price, 29.95)
  assert.equal(order.totalAmount, 59.9)
  assert.equal(order.deliveryAddress.city, 'Prayagraj')
  assert.equal(cartItems.length, 0)
  assert.equal(shirt.stock, 3)
  assert.equal(savedOrders.length, 1)
})

test('customer cannot place an order with an empty cart', async () => {
  const result = await request(
    'POST',
    '',
    { addressId: address._id.toString() },
    400,
  )

  assert.equal(result.code, 'EMPTY_CART')
  assert.equal(savedOrders.length, 0)
  assert.equal(shirt.stock, 5)
})

test('customer cannot place an order with an invalid address', async () => {
  cartItems = [
    {
      product: shirt._id,
      quantity: 1,
      size: 'M',
      colour: 'Blue',
    },
  ]

  const result = await request(
    'POST',
    '',
    { addressId: new mongoose.Types.ObjectId().toString() },
    404,
  )

  assert.equal(result.code, 'ADDRESS_NOT_FOUND')
  assert.equal(savedOrders.length, 0)
  assert.equal(cartItems.length, 1)
  assert.equal(shirt.stock, 5)
})

test('admin cannot use customer order endpoints', async () => {
  const result = await request(
    'POST',
    '',
    { addressId: address._id.toString() },
    403,
    admin,
  )

  assert.equal(result.code, 'CUSTOMER_REQUIRED')
  assert.equal(savedOrders.length, 0)
})

test('customer cannot order more items than available stock', async () => {
  cartItems = [
    {
      product: shirt._id,
      quantity: 6,
      size: 'M',
      colour: 'Blue',
    },
  ]

  const result = await request(
    'POST',
    '',
    { addressId: address._id.toString() },
    409,
  )

  assert.equal(result.code, 'INSUFFICIENT_STOCK')
  assert.equal(savedOrders.length, 0)
  assert.equal(cartItems.length, 1)
  assert.equal(shirt.stock, 5)
})

test('customer cannot order an inactive product', async () => {
  shirt.isActive = false

  cartItems = [
    {
      product: shirt._id,
      quantity: 1,
      size: 'M',
      colour: 'Blue',
    },
  ]

  const result = await request(
    'POST',
    '',
    { addressId: address._id.toString() },
    400,
  )

  assert.equal(result.code, 'PRODUCT_UNAVAILABLE')
  assert.equal(savedOrders.length, 0)
  assert.equal(cartItems.length, 1)
  assert.equal(shirt.stock, 5)
})

test('customer cannot order an unavailable size or colour', async () => {
  cartItems = [
    {
      product: shirt._id,
      quantity: 1,
      size: 'XXL',
      colour: 'Blue',
    },
  ]

  const result = await request(
    'POST',
    '',
    { addressId: address._id.toString() },
    400,
  )

  assert.equal(result.code, 'INVALID_PRODUCT_VARIANT')
  assert.equal(savedOrders.length, 0)
  assert.equal(cartItems.length, 1)
  assert.equal(shirt.stock, 5)
})

test('customer can retrieve their own order', async () => {
  cartItems = [
    {
      product: shirt._id,
      quantity: 1,
      size: 'M',
      colour: 'Blue',
    },
  ]

  const created = await request(
    'POST',
    '',
    { addressId: address._id.toString() },
    201,
  )

  const orderId = created.data.order._id

  const result = await request('GET', `/${orderId}`, undefined, 200)

  assert.equal(result.data.order._id, orderId)
  assert.equal(result.data.order.status, 'Pending')
})

test('customer cannot retrieve another customer order', async () => {
  cartItems = [
    {
      product: shirt._id,
      quantity: 1,
      size: 'M',
      colour: 'Blue',
    },
  ]

  const created = await request(
    'POST',
    '',
    { addressId: address._id.toString() },
    201,
  )

  const orderId = created.data.order._id

  const result = await request('GET', `/${orderId}`, undefined, 404, other)

  assert.equal(result.code, 'ORDER_NOT_FOUND')
})
