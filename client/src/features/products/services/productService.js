import apiClient from '../../../lib/apiClient.js'

export const getProducts = async () =>
  (await apiClient.get('/products')).data.data.products
export const getProductById = async (id) =>
  (await apiClient.get('/products/' + encodeURIComponent(id))).data.data.product
export const createProduct = async (data) =>
  (await apiClient.post('/products', data)).data.data.product
export const updateProduct = async (id, data, expectedStock) =>
  (
    await apiClient.put('/products/' + encodeURIComponent(id), data, {
      headers: { 'X-Expected-Stock': expectedStock },
    })
  ).data.data.product
export const deleteProduct = async (id) =>
  (await apiClient.delete('/products/' + encodeURIComponent(id))).data.data
    .product
