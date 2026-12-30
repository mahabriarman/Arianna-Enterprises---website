import { test } from 'node:test'
import assert from 'node:assert/strict'

import User from '../modules/users/User.js'
import Product from '../modules/products/Product.js'
import Cart from '../modules/cart/Cart.js'
import Order from '../modules/orders/Order.js'
import BulkOrderRequest from '../modules/bulk-orders/BulkOrderRequest.js'

const expectValidationError = async (document, fields) => {
  await assert.rejects(document.validate(), (error) => {
    for (const field of fields) {
      assert.ok(error.errors[field], `Expected validation error for ${field}`)
    }

    return true
  })
}

test('All five database models should be registered', () => {
  assert.equal(User.modelName, 'User')
  assert.equal(Product.modelName, 'Product')
  assert.equal(Cart.modelName, 'Cart')
  assert.equal(Order.modelName, 'Order')
  assert.equal(BulkOrderRequest.modelName, 'BulkOrderRequest')
})

test('User should require name, email and password', async () => {
  await expectValidationError(new User({}), ['name', 'email', 'password'])
})

test('User should reject passwords shorter than 8 characters', async () => {
  const user = new User({
    name: 'Test User',
    email: 'test@example.com',
    password: '1234567',
  })

  await expectValidationError(user, ['password'])
})

test('Product should require its mandatory fields', async () => {
  await expectValidationError(new Product({}), [
    'name',
    'description',
    'category',
    'price',
    'imageUrl',
  ])
})

test('Product should reject negative prices and stock', async () => {
  const product = new Product({
    name: 'Test Shirt',
    description: 'A test shirt',
    category: 'Shirts',
    price: -100,
    sizes: ['M'],
    colours: ['Black'],
    stock: -5,
    imageUrl: 'https://example.com/shirt.jpg',
  })

  await expectValidationError(product, ['price', 'stock'])
})

test('Cart should require a user reference', async () => {
  await expectValidationError(new Cart({}), ['user'])
})

test('Order should require user, products and delivery address', async () => {
  await expectValidationError(new Order({}), [
    'user',
    'products',
    'deliveryAddress',
  ])
})

test('Order should reject an invalid status', async () => {
  const order = new Order({
    user: '507f1f77bcf86cd799439011',
    products: [
      {
        product: '507f1f77bcf86cd799439012',
        quantity: 1,
        size: 'M',
        colour: 'Black',
        price: 500,
      },
    ],
    totalAmount: 500,
    deliveryAddress: 'Test Address',
    status: 'InvalidStatus',
  })

  await expectValidationError(order, ['status'])
})

test('BulkOrderRequest should require customer details', async () => {
  await expectValidationError(new BulkOrderRequest({}), [
    'name',
    'email',
    'phone',
    'productDetails',
    'quantity',
  ])
})

test('Product validates stock, price, image protocol and trimmed options', async () => {
  const product = new Product({
    name: 'Shirt',
    description: 'Cotton',
    category: 'Tops',
    price: Infinity,
    stock: 1.5,
    imageUrl: 'javascript:alert(1)',
    sizes: ['  '],
    colours: [],
  })
  await expectValidationError(product, [
    'price',
    'stock',
    'imageUrl',
    'sizes.0',
    'colours',
  ])
})
