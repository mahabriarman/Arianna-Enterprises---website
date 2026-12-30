import apiClient from '../../../lib/apiClient.js'

export async function submitBulkOrder(values) {
  return (await apiClient.post('/bulk-orders', values)).data.data.request
}

export async function getBulkOrders(signal) {
  return (await apiClient.get('/admin/bulk-orders', { signal })).data.data
    .requests
}
