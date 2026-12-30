import apiClient from '../../../lib/apiClient.js'

export const createOrder = async (addressId) =>
  (
    await apiClient.post('/orders', {
      addressId,
    })
  ).data.data.order

export const getOrderById = async (orderId) =>
  (await apiClient.get(`/orders/${orderId}`)).data.data.order
