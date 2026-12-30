import apiClient from '../../../lib/apiClient.js'

export const getCart = async () => (await apiClient.get('/cart')).data.data.cart
export const addItem = async (item) =>
  (await apiClient.post('/cart/items', item)).data.data.cart
export const updateItem = async (id, quantity) =>
  (await apiClient.put('/cart/items/' + encodeURIComponent(id), { quantity }))
    .data.data.cart
export const removeItem = async (id) =>
  (await apiClient.delete('/cart/items/' + encodeURIComponent(id))).data.data
    .cart
export const clearCart = async () =>
  (await apiClient.delete('/cart')).data.data.cart
