import { after, before, test, mock } from 'node:test'
import assert from 'node:assert/strict'
import { Types } from 'mongoose'
import app from '../../app.js'
import { createAuthToken } from '../../utils/auth.js'
import User from '../users/User.js'
import Order from './Order.js'

const admin = new User({ role: 'admin' })
const owner = new User({ role: 'customer' })
const other = new User({ role: 'customer' })
const orders = new Map()
let server
let race

function fixture(status) {
  const order = {
    _id: new Types.ObjectId(),
    user: owner._id,
    status,
    createdAt: new Date(),
    totalAmount: 499,
    deliveryAddress: 'Stored address',
    products: [],
  }
  orders.set(String(order._id), order)
  return order
}

before(async () => {
  mock.method(User, 'findById', (id) => ({
    select: async () => [admin, owner, other].find((user) => user.id === id),
  }))
  mock.method(Order.collection, 'findOne', async ({ _id, user }) => {
    const order = orders.get(String(_id))
    const snapshot =
      order && (!user || order.user.equals(user)) ? { ...order } : null
    if (race && String(_id) === race.id) {
      const gate = race
      if (++gate.reads === 2) gate.resolve()
      await gate.promise
    }
    return snapshot
  })
  mock.method(
    Order.collection,
    'findOneAndUpdate',
    async ({ _id, status }, update) => {
      const order = orders.get(String(_id))
      if (order?.status !== status) return null
      assert.deepEqual(Object.keys(update.$set).sort(), ['status', 'updatedAt'])
      order.status = update.$set.status
      return { ...order }
    },
  )
  server = app.listen(0, '127.0.0.1')
  await new Promise((resolve) => server.once('listening', resolve))
})

after(async () => {
  mock.restoreAll()
  if (server) await new Promise((resolve) => server.close(resolve))
})

async function request(path, { user = admin, body, expected } = {}) {
  const response = await fetch(
    'http://127.0.0.1:' + server.address().port + path,
    {
      method: body ? 'PATCH' : 'GET',
      headers: {
        ...(user && { Authorization: 'Bearer ' + createAuthToken(user) }),
        ...(body && { 'Content-Type': 'application/json' }),
        ...(expected && { 'X-Expected-Order-Status': expected }),
      },
      body: body && JSON.stringify(body),
    },
  )
  return { status: response.status, ...(await response.json()) }
}

test('allows every proposed transition through both prefixes', async () => {
  const valid = {
    Pending: ['Confirmed', 'Cancelled'],
    Confirmed: ['Processing', 'Cancelled'],
    Processing: ['Shipped', 'Cancelled'],
    Shipped: ['Delivered'],
  }
  for (const prefix of ['/api', '/api/v1']) {
    for (const [from, targets] of Object.entries(valid)) {
      for (const status of targets) {
        const order = fixture(from)
        const result = await request(
          prefix + '/admin/orders/' + order._id + '/status',
          { body: { status } },
        )
        assert.equal(result.status, 200, result.message)
        assert.equal(result.data.order.status, status)
        assert.deepEqual(result.data.allowedStatuses, valid[status] ?? [])
      }
    }
  }
})

test('customer sees the updated status and other customers remain blocked', async () => {
  const order = fixture('Pending')
  await request('/api/admin/orders/' + order._id + '/status', {
    body: { status: 'Confirmed' },
  })
  for (const [user, status] of [
    [owner, 200],
    [other, 404],
  ]) {
    const result = await request('/api/orders/' + order._id, { user })
    assert.equal(result.status, status)
    if (status === 200) assert.equal(result.data.order.status, 'Confirmed')
  }
})

test('rejects unauthorized requests, bad IDs, unexpected fields and invalid or terminal transitions', async () => {
  const order = fixture('Pending')
  const path = '/api/admin/orders/' + order._id + '/status'
  const body = { status: 'Confirmed' }
  assert.equal((await request(path, { body, user: null })).status, 401)
  assert.equal((await request(path, { body, user: owner })).status, 403)
  assert.equal(
    (await request('/api/admin/orders/invalid/status', { body })).status,
    400,
  )
  assert.equal(
    (
      await request('/api/admin/orders/' + new Types.ObjectId() + '/status', {
        body,
      })
    ).status,
    404,
  )
  for (const invalid of [
    { status: 'Unknown' },
    { ...body, totalAmount: 1 },
    { status: { $ne: null } },
  ]) {
    assert.equal((await request(path, { body: invalid })).status, 400)
  }
  for (const from of ['Pending', 'Delivered', 'Cancelled']) {
    const record = fixture(from)
    const failure = await request(
      '/api/admin/orders/' + record._id + '/status',
      { body: { status: 'Shipped' } },
    )
    assert.equal(failure.code, 'INVALID_STATUS_TRANSITION')
    assert.equal(record.status, from)
  }
})

test('rejects stale client expectations and permits only one atomic update from the same current status', async () => {
  const order = fixture('Confirmed')
  const path = '/api/admin/orders/' + order._id + '/status'
  const outdated = await request(path, {
    body: { status: 'Cancelled' },
    expected: 'Pending',
  })
  assert.equal(outdated.code, 'ORDER_STATUS_CONFLICT')
  race = { ...Promise.withResolvers(), id: String(order._id), reads: 0 }
  try {
    const results = await Promise.all(
      ['Processing', 'Cancelled'].map((status) =>
        request(path, { body: { status } }),
      ),
    )
    assert.deepEqual(results.map(({ status }) => status).sort(), [200, 409])
    assert.equal(
      results.find(({ status }) => status === 409).code,
      'ORDER_STATUS_CONFLICT',
    )
  } finally {
    race = null
  }
})
