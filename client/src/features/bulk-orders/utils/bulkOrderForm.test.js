import { test } from 'node:test'
import assert from 'node:assert/strict'
import { bulkOrderValues } from './bulkOrderForm.js'

const fields = {
  productId: '',
  productName: 'A shirt',
  quantity: ' 1 ',
  sizeRequirements: 'M',
  colourRequirements: 'Blue',
  name: ' Customer ',
  email: 'customer@example.test',
  phone: '+91 1234567890',
}

test('normalizes a named enquiry and permits quantity one', () => {
  const { errors, payload } = bulkOrderValues(fields)
  assert.deepEqual(errors, {})
  assert.equal(payload.name, 'Customer')
  assert.equal(payload.quantity, 1)
  assert.equal(payload.productName, 'A shirt')
})

test('sends only the selected catalogue ID when a product is selected', () => {
  const { errors, payload } = bulkOrderValues({
    ...fields,
    productId: 'selected',
  })
  assert.deepEqual(errors, {})
  assert.equal(payload.productId, 'selected')
  assert.equal(Object.hasOwn(payload, 'productName'), false)
})

test('reports field errors for invalid quantities, contacts and required requirements', () => {
  for (const quantity of ['', '0', '-1', '1.5', '1e2', '9007199254740992']) {
    assert.ok(bulkOrderValues({ ...fields, quantity }).errors.quantity)
  }
  const { errors } = bulkOrderValues({
    ...fields,
    name: ' ',
    email: 'missing-at',
    phone: '555',
    productName: '',
    sizeRequirements: '',
    colourRequirements: '',
  })
  assert.deepEqual(Object.keys(errors).sort(), [
    'colourRequirements',
    'email',
    'name',
    'phone',
    'productName',
    'sizeRequirements',
  ])
})
