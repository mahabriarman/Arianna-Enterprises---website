import apiClient from '../../../lib/apiClient.js'

export async function getOrders(signal) {
  return (await apiClient.get('/orders/my-orders', { signal })).data.data.orders
}

export async function getOrder(id, signal) {
  return (await apiClient.get('/orders/' + encodeURIComponent(id), { signal }))
    .data.data.order
}

export async function createOrder({ key, addressId, checkoutToken }) {
  const response = await apiClient.post(
    '/orders',
    { addressId, checkoutToken },
    {
      headers: { 'Idempotency-Key': key },
    },
  )
  return response.data.data.order
}

export async function updateOrderStatus(id, status, expectedStatus) {
  const response = await apiClient.patch(
    '/admin/orders/' + encodeURIComponent(id) + '/status',
    { status },
    { headers: { 'X-Expected-Order-Status': expectedStatus } },
  )
  return response.data.data
}
