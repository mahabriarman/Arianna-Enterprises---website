import test from 'node:test'
import assert from 'node:assert/strict'
import { requireAdmin } from '../middleware/authMiddleware.js'

test('requireAdmin allows an admin', () => {
  const req = { user: { role: 'admin' } }
  let nextError = 'not called'

  requireAdmin(req, {}, (error) => {
    nextError = error
  })

  assert.equal(nextError, undefined)
})

test('requireAdmin rejects a customer with 403', () => {
  const req = { user: { role: 'customer' } }
  let nextError

  requireAdmin(req, {}, (error) => {
    nextError = error
  })

  assert.equal(nextError?.statusCode, 403)
  assert.equal(nextError?.code, 'ADMIN_ACCESS_REQUIRED')
})

test('requireAdmin rejects a request without a user', () => {
  const req = {}
  let nextError

  requireAdmin(req, {}, (error) => {
    nextError = error
  })

  assert.equal(nextError?.statusCode, 403)
})
