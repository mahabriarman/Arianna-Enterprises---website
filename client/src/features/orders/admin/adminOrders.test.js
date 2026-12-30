import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { createServer } from 'vite'

const fixtureKey = Symbol.for('arianna.adminOrderTest')
const summary = {
  _id: 'order-fixture',
  createdAt: '2026-09-01T12:00:00.000Z',
  status: 'Delivered',
  totalAmount: 399,
  customer: { name: 'Fixture Customer', email: 'first+orders@example.test' },
}
let vite
let List
let Details
let BulkRequest
let AdminBulkOrders
let BulkOrderRequests
let AuthContext

before(async () => {
  vite = await createServer({
    server: { middlewareMode: true, ws: false },
    appType: 'custom',
    plugins: [
      {
        name: 'admin-order-test-data',
        enforce: 'pre',
        load(id) {
          if (id.endsWith('/orders/hooks/useAdminOrderData.js')) {
            return "export default function useAdminOrderData(path) { return globalThis[Symbol.for('arianna.adminOrderTest')](path) }"
          }
        },
      },
    ],
  })
  ;({ default: List } = await vite.ssrLoadModule(
    '/src/features/orders/admin/AdminOrderList.jsx',
  ))
  ;({ default: Details } = await vite.ssrLoadModule(
    '/src/features/orders/admin/AdminOrderDetails.jsx',
  ))
  ;({ default: BulkRequest } = await vite.ssrLoadModule(
    '/src/features/bulk-orders/pages/BulkOrderRequest.jsx',
  ))
  ;({ default: AdminBulkOrders, BulkOrderRequests } = await vite.ssrLoadModule(
    '/src/features/bulk-orders/admin/AdminBulkOrders.jsx',
  ))
  ;({ AuthContext } = await vite.ssrLoadModule(
    '/src/features/auth/context/authContext.js',
  ))
})

after(async () => {
  await vite?.close()
})

function render(result, { detail = false, filters, onRequest } = {}) {
  globalThis[fixtureKey] = (path) => {
    onRequest?.(path)
    return result
  }
  try {
    return renderToStaticMarkup(
      createElement(
        MemoryRouter,
        {
          initialEntries: [
            {
              pathname: detail
                ? '/admin/orders/order-fixture'
                : '/admin/orders',
              state: filters && { orderFilters: filters },
            },
          ],
        },
        createElement(
          Routes,
          null,
          createElement(Route, {
            path: '/admin/orders',
            element: createElement(List),
          }),
          createElement(Route, {
            path: '/admin/orders/:orderId',
            element: createElement(Details),
          }),
        ),
      ),
    )
  } finally {
    delete globalThis[fixtureKey]
  }
}

test('renders orders, result count, and detail navigation with combined filter state', () => {
  const filters = { search: 'first+orders', status: 'Delivered' }
  const html = render(
    { data: { orders: [summary] }, statuses: ['Pending', 'Delivered'] },
    {
      filters,
      onRequest: (path) =>
        assert.deepEqual(
          Object.fromEntries(new URLSearchParams(path)),
          filters,
        ),
    },
  )
  for (const value of [
    'Fixture Customer',
    'first+orders@example.test',
    '1 order found',
    'View Details',
    'Clear Filters',
  ])
    assert.ok(html.includes(value))
  assert.match(html, /href="\/admin\/orders\/order-fixture"/)
})

test('renders list loading, empty, no matches, and error states', () => {
  assert.match(render({}), /Loading orders/)
  assert.match(render({ data: { orders: [] } }), /No orders yet/)
  assert.match(
    render(
      { data: { orders: [] } },
      { filters: { search: 'missing', status: '' } },
    ),
    /No matching orders/,
  )
  assert.match(
    render({ error: { message: 'Unable to load orders' } }),
    /Unable to load orders/,
  )
})

test('renders detail loading, error, and customer and order snapshots', () => {
  const options = {
    detail: true,
    onRequest: (path) => assert.equal(path, '/order-fixture'),
  }
  assert.match(render({}, options), /Loading order details/)
  assert.match(
    render({ error: { message: 'Order not found.' } }, options),
    /Order not found/,
  )
  const html = render(
    {
      data: {
        order: {
          ...summary,
          customer: { ...summary.customer, phone: '+91 1234567890' },
          deliveryAddress: 'Historical address',
          products: [
            {
              name: 'Shirt',
              imageUrl: 'https://example.test/shirt.jpg',
              quantity: 2,
              size: 'M',
              colour: 'Blue',
              price: 199.5,
            },
          ],
        },
      },
    },
    options,
  )
  for (const value of [
    'Fixture Customer',
    '+91 1234567890',
    'Historical address',
    'shirt.jpg',
    '199.50',
    'Back to Orders',
  ])
    assert.ok(html.includes(value))
})

test('renders only server-provided transitions and disables updates until a status is selected', () => {
  const order = { ...summary, status: 'Pending', products: [] }
  const html = render(
    { data: { order, allowedStatuses: ['Confirmed', 'Cancelled'] } },
    { detail: true },
  )
  assert.match(html, /value="Confirmed"/)
  assert.match(html, /value="Cancelled"/)
  assert.doesNotMatch(html, /value="Delivered"/)
  assert.match(html, /<button[^>]*disabled[^>]*>Update Status<\/button>/)
  const terminal = render(
    { data: { order: { ...order, status: 'Delivered' }, allowedStatuses: [] } },
    { detail: true },
  )
  assert.match(terminal, /No further status changes/)
  assert.doesNotMatch(terminal, /name="newStatus"/)
})

test('prefills the customer enquiry form and renders the admin bulk-order loading state', () => {
  const user = {
    role: 'customer',
    name: 'Enquiry User',
    email: 'enquiry@example.test',
    phone: '+91 1234567890',
  }
  const html = renderToStaticMarkup(
    createElement(
      AuthContext.Provider,
      { value: { user } },
      createElement(BulkRequest),
    ),
  )
  for (const value of [
    user.name,
    user.email,
    user.phone,
    'Size requirements',
    'Colour requirements',
    'Submit Request',
  ]) {
    assert.ok(html.includes(value), value)
  }
  assert.match(
    renderToStaticMarkup(createElement(AdminBulkOrders)),
    /Loading bulk order requests/,
  )
})

test('renders admin bulk request data, empty and error states', () => {
  const view = (props) =>
    renderToStaticMarkup(createElement(BulkOrderRequests, props))
  assert.match(view({ requests: [] }), /No bulk requests yet/)
  assert.match(
    view({ error: { message: 'Could not retrieve requests.' } }),
    /Could not retrieve requests/,
  )
  const html = view({
    requests: [
      {
        _id: 'enquiry-fixture',
        name: 'Enquiry User',
        email: 'enquiry@example.test',
        phone: '+91 1234567890',
        productDetails: 'Polo Shirt',
        quantity: 50,
        sizeRequirements: '20 M and 30 L',
        colourRequirements: 'Blue',
        createdAt: summary.createdAt,
        status: 'Pending',
      },
    ],
  })
  for (const value of [
    'enquiry-fixture',
    'enquiry@example.test',
    'Polo Shirt',
    '20 M and 30 L',
    'Blue',
    'Pending',
  ]) {
    assert.ok(html.includes(value), value)
  }
})
