import assert from 'node:assert/strict'
import { test } from 'node:test'
import canCheckout from './canCheckout.js'

test('requires a reviewed, nonempty cart with every line available', () => {
  assert.equal(canCheckout(null), false)
  assert.equal(canCheckout({ items: [{ available: true }] }), false)
  assert.equal(canCheckout({ checkoutToken: 'reviewed', items: [] }), false)
  assert.equal(
    canCheckout({
      checkoutToken: 'reviewed',
      items: [{ available: true }, { available: false }],
    }),
    false,
  )
  assert.equal(
    canCheckout({ checkoutToken: 'reviewed', items: [{ available: true }] }),
    true,
  )
})
