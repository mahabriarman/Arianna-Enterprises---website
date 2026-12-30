import apiClient from '../../../lib/apiClient.js'

export async function getOrders(signal) {
  return (await apiClient.get('/orders/my-orders', { signal })).data.data.orders
}

export async function getOrder(id, signal) {
  return (await apiClient.get('/orders/' + encodeURIComponent(id), { signal }))
    .data.data.order
}
