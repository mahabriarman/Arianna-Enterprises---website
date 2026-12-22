import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import app from '../app.js'
import validateObjectId from '../utils/validateObjectId.js'
import ApiResponse from '../utils/apiResponse.js'
import ApiError from '../utils/apiError.js'

let server
let baseUrl

before(async () => {
  server = app.listen(0)

  await new Promise((resolve) => {
    server.once('listening', resolve)
  })

  const address = server.address()
  baseUrl = `http://127.0.0.1:${address.port}`
})

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => {
      if (error) reject(error)
      else resolve()
    })
  })
})

test('Health route should return 200', async () => {
  const response = await fetch(`${baseUrl}/api/v1/health`)
  const body = await response.json()

  assert.equal(response.status, 200)
  assert.equal(body.success, true)
  assert.equal(body.message, 'Arianna Enterprises API is running')
})

test('Unknown route should return 404', async () => {
  const response = await fetch(`${baseUrl}/api/v1/unknown`)
  const body = await response.json()

  assert.equal(response.status, 404)
  assert.equal(body.success, false)
  assert.equal(body.code, 'ROUTE_NOT_FOUND')
})

test('Invalid JSON should return 400', async () => {
  const response = await fetch(`${baseUrl}/api/v1/health`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: '{"name":"Ayush",}',
  })

  const body = await response.json()

  assert.equal(response.status, 400)
  assert.equal(body.success, false)
  assert.equal(body.code, 'INVALID_JSON')
})

test('Valid MongoDB ObjectId should return true', () => {
  const result = validateObjectId('507f1f77bcf86cd799439011')

  assert.equal(result, true)
})

test('Invalid MongoDB ObjectId should return false', () => {
  const result = validateObjectId('invalid-id')

  assert.equal(result, false)
})

test('ApiResponse should create a standard success response', () => {
  const response = new ApiResponse(200, 'Success', { name: 'Ayush' })

  assert.equal(response.success, true)
  assert.equal(response.message, 'Success')
  assert.deepEqual(response.data, { name: 'Ayush' })
  assert.equal(response.pagination, null)
})

test('ApiError should create a standard application error', () => {
  const error = new ApiError({
    message: 'Invalid password',
    statusCode: 401,
    code: 'INVALID_PASSWORD',
  })

  assert.equal(error.message, 'Invalid password')
  assert.equal(error.statusCode, 401)
  assert.equal(error.code, 'INVALID_PASSWORD')
  assert.equal(error.isOperational, true)
})
