import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import mongoose from 'mongoose'
import app from '../app.js'
import User from '../models/User.js'
import { createAuthToken } from '../utils/auth.js'

const firstId = new mongoose.Types.ObjectId()
const secondId = new mongoose.Types.ObjectId()
const users = new Map([
  [
    firstId.toString(),
    new User({
      _id: firstId,
      name: 'First User',
      email: 'first@example.com',
      password: 'password123',
    }),
  ],
  [
    secondId.toString(),
    new User({
      _id: secondId,
      name: 'Second User',
      email: 'second@example.com',
      password: 'password123',
    }),
  ],
])
for (const user of users.values()) {
  user.save = async () => {
    await user.validate()
    return user
  }
}

let server
let baseUrl
let originalFindById

before(async () => {
  originalFindById = User.findById
  User.findById = (id) => ({
    select: async () => users.get(id.toString()) || null,
    then: (resolve, reject) =>
      Promise.resolve(users.get(id.toString()) || null).then(resolve, reject),
  })
  server = app.listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  baseUrl = `http://127.0.0.1:${server.address().port}`
})

after(async () => {
  User.findById = originalFindById
  await new Promise((resolve) => server.close(resolve))
})

const request = async (path, user, method = 'GET', data) => {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      ...(user && { Authorization: `Bearer ${createAuthToken(user)}` }),
      ...(data && { 'Content-Type': 'application/json' }),
    },
    ...(data && { body: JSON.stringify(data) }),
  })
  return { status: response.status, body: await response.json() }
}

test('profile and address routes enforce authentication, ownership and validation', async () => {
  const first = users.get(firstId.toString())
  const second = users.get(secondId.toString())
  const path = '/api/users'

  assert.equal((await request(`${path}/profile`)).status, 401)
  assert.equal((await request('/api/v1/users/addresses')).status, 401)

  let result = await request(`${path}/profile`, first)
  assert.equal(result.status, 200)
  assert.equal(result.body.data.user.email, 'first@example.com')
  assert.equal(result.body.data.user.password, undefined)

  result = await request(`${path}/profile`, first, 'PUT', {
    name: 'Updated User',
    phone: '+91 9876543210',
  })
  assert.equal(result.status, 200)
  assert.equal(result.body.data.user.name, 'Updated User')
  // Phone number must contain exactly 10 valid Indian mobile digits.
  assert.equal(
    (
      await request(`${path}/profile`, first, 'PUT', {
        phone: '987654321',
      })
    ).status,
    400,
  )

  assert.equal(
    (
      await request(`${path}/profile`, first, 'PUT', {
        phone: '98765432101',
      })
    ).status,
    400,
  )

  assert.equal(
    (
      await request(`${path}/profile`, first, 'PUT', {
        phone: '5876543210',
      })
    ).status,
    400,
  )

  result = await request(`${path}/profile`, first, 'PUT', {
    phone: '+91 9876543210',
  })
  assert.equal(result.status, 200)
  assert.equal(result.body.data.user.phone, '+91 9876543210')
  assert.equal(
    (await request(`${path}/profile`, first, 'PUT', { phone: 'abc' })).status,
    400,
  )
  assert.equal(
    (
      await request(`${path}/profile`, first, 'PUT', {
        phone: `+91 ${' '.repeat(30)}9876543210`,
      })
    ).status,
    400,
  )
  assert.equal(
    (await request(`${path}/profile`, first, 'PUT', { role: 'admin' })).status,
    400,
  )
  assert.equal(second.name, 'Second User')

  const address = {
    line1: '12 Main Street',
    city: 'Delhi',
    state: 'Delhi',
    postalCode: '110001',
    country: 'India',
  }
  result = await request(`${path}/addresses`, first, 'POST', address)
  assert.equal(result.status, 201)
  assert.equal(result.body.data.address.isDefault, true)
  const firstAddressId = result.body.data.address._id

  result = await request('/api/v1/users/addresses', first, 'POST', {
    ...address,
    line1: '34 Side Street',
  })
  assert.equal(result.status, 201)
  const secondAddressId = result.body.data.address._id
  assert.equal(result.body.data.address.isDefault, false)

  assert.equal(
    (
      await request(`${path}/addresses/${firstAddressId}`, second, 'PUT', {
        isDefault: true,
      })
    ).status,
    404,
  )
  assert.equal(
    (await request(`${path}/addresses/${firstAddressId}`, second, 'DELETE'))
      .status,
    404,
  )
  assert.equal(
    (await request(`${path}/addresses`, second)).body.data.addresses.length,
    0,
  )
  assert.equal(
    (
      await request(`${path}/addresses`, first, 'POST', {
        ...address,
        postalCode: '',
      })
    ).status,
    400,
  )
  assert.equal(
    (
      await request(`${path}/addresses/${secondAddressId}`, first, 'PUT', {
        city: '',
      })
    ).status,
    400,
  )
  assert.equal(
    (await request(`${path}/addresses/invalid`, first, 'DELETE')).status,
    400,
  )

  result = await request(`${path}/addresses/${secondAddressId}`, first, 'PUT', {
    city: 'Mumbai',
    isDefault: true,
  })
  assert.equal(result.status, 200)
  assert.equal(result.body.data.address.city, 'Mumbai')
  result = await request(`${path}/addresses`, first)
  assert.equal(
    result.body.data.addresses.filter((item) => item.isDefault).length,
    1,
  )
  assert.equal(
    result.body.data.addresses.find((item) => item.isDefault)._id,
    secondAddressId,
  )

  result = await request(
    `${path}/addresses/${secondAddressId}`,
    first,
    'DELETE',
  )
  assert.equal(result.status, 200)
  assert.equal(result.body.data.addresses.length, 1)
  assert.equal(result.body.data.addresses[0]._id, firstAddressId)
  assert.equal(result.body.data.addresses[0].isDefault, true)
})

test('user model rejects multiple default addresses', async () => {
  const address = {
    line1: '12 Main Street',
    city: 'Delhi',
    state: 'Delhi',
    postalCode: '110001',
    country: 'India',
    isDefault: true,
  }
  const user = new User({
    name: 'Example User',
    email: 'example@example.com',
    password: 'password123',
    addresses: [address, address],
  })
  await assert.rejects(user.validate(), (error) => {
    assert.ok(error.errors.addresses)
    return true
  })
})
