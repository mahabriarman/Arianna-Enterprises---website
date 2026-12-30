import { after, before, test, mock } from 'node:test'
import assert from 'node:assert/strict'
import { Types } from 'mongoose'
import app from '../../app.js'
import { createAuthToken } from '../../utils/auth.js'
import User from '../users/User.js'
import Product from '../products/Product.js'
import BulkOrderRequest from './BulkOrderRequest.js'

const admin = new User({ role: 'admin' })
const customer = new User({ role: 'customer' })
const product = new Product({ name: 'Catalogue Shirt', isActive: true })
const requests = []
const valid = {
  name: '  Enquiry Customer ',
  email: 'Buyer@Example.test',
  phone: '+91 1234567890',
  productName: 'Custom T-shirts',
  quantity: 1,
  sizeRequirements: '20 M',
  colourRequirements: 'Navy',
}
let server

before(async () => {
  mock.method(User, 'findById', (id) => ({
    select: async () => (id === admin.id ? admin : customer),
  }))
  mock.method(Product.collection, 'findOne', async ({ _id, isActive }) =>
    product._id.equals(_id) && isActive ? product.toObject() : null,
  )
  mock.method(BulkOrderRequest.collection, 'insertOne', async (doc) => {
    requests.push(doc)
    return { insertedId: doc._id }
  })
  mock.method(
    BulkOrderRequest.collection,
    'find',
    (filter, { sort, projection }) => ({
      toArray: async () => {
        assert.deepEqual(sort, { createdAt: -1, _id: -1 })
        assert.equal(Object.hasOwn(projection, 'user'), false)
        return requests
          .toReversed()
          .map((doc) =>
            Object.fromEntries(
              Object.entries(doc).filter(
                ([key]) => key === '_id' || projection[key],
              ),
            ),
          )
      },
    }),
  )
  server = app.listen(0, '127.0.0.1')
  await new Promise((resolve) => server.once('listening', resolve))
})

after(async () => {
  mock.restoreAll()
  if (server) await new Promise((resolve) => server.close(resolve))
})

async function request(path, user, body) {
  const response = await fetch(
    'http://127.0.0.1:' + server.address().port + path,
    {
      method: body ? 'POST' : 'GET',
      headers: {
        ...(user && { Authorization: 'Bearer ' + createAuthToken(user) }),
        ...(body && { 'Content-Type': 'application/json' }),
      },
      body: body && JSON.stringify(body),
    },
  )
  assert.equal(response.headers.get('cache-control'), 'private, no-store')
  return { status: response.status, ...(await response.json()) }
}

test('admin sees an empty list and both prefixes enforce customer and admin roles', async () => {
  for (const prefix of ['/api', '/api/v1']) {
    const list = prefix + '/admin/bulk-orders'
    const submit = prefix + '/bulk-orders'
    assert.deepEqual((await request(list, admin)).data.requests, [])
    assert.equal((await request(list, null)).status, 401)
    assert.equal((await request(list, customer)).status, 403)
    assert.equal((await request(submit, null, valid)).status, 401)
    assert.equal((await request(submit, admin, valid)).status, 403)
  }
})

test('stores named and catalogue enquiries and lists their snapshots newest first', async () => {
  const first = await request('/api/bulk-orders', customer, valid)
  const { productName, ...fields } = valid
  assert.equal(productName, 'Custom T-shirts')
  const second = await request('/api/v1/bulk-orders', customer, {
    ...fields,
    productId: product.id,
  })
  for (const result of [first, second]) {
    assert.equal(result.status, 201, result.message)
    assert.equal(result.data.request.status, 'Pending')
    assert.deepEqual(Object.keys(result.data.request), ['_id', 'status'])
  }
  assert.ok(requests.every(({ user }) => user.equals(customer._id)))
  assert.equal(requests[1].product.toString(), product.id)
  const listed = (await request('/api/v1/admin/bulk-orders', admin)).data
    .requests
  assert.deepEqual(
    listed.map(({ _id }) => _id),
    [second.data.request._id, first.data.request._id],
  )
  assert.deepEqual(
    listed.map(({ productDetails }) => productDetails),
    [product.name, productName],
  )
  const { name, email, phone, quantity, sizeRequirements, colourRequirements } =
    listed[0]
  assert.deepEqual(
    [name, email, phone, quantity, sizeRequirements, colourRequirements],
    [
      'Enquiry Customer',
      'buyer@example.test',
      valid.phone,
      1,
      valid.sizeRequirements,
      valid.colourRequirements,
    ],
  )
  assert.equal(Object.hasOwn(listed[0], 'user'), false)
})

test('rejects missing fields, invalid contact and quantity, product references and administrative fields', async () => {
  const total = requests.length
  for (const patch of [
    { name: '' },
    { email: 'broken' },
    { phone: '123' },
    { quantity: 0 },
    { quantity: -1 },
    { quantity: 1.5 },
    { quantity: '5' },
    { sizeRequirements: '' },
    { colourRequirements: '' },
    { productName: '' },
    { productName: '', productId: 'invalid' },
    { productName: '', productId: String(new Types.ObjectId()) },
    { productId: product.id },
    { status: 'Approved' },
    { price: 1 },
    { user: admin.id },
  ]) {
    const response = await request('/api/bulk-orders', customer, {
      ...valid,
      ...patch,
    })
    assert.equal(response.status, 400, JSON.stringify(patch))
    assert.equal(response.code, 'INVALID_BULK_REQUEST')
  }
  assert.equal(requests.length, total)
})
