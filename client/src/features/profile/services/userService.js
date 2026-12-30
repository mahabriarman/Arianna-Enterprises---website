import apiClient from '../../../lib/apiClient.js'

export const getProfile = async () =>
  (await apiClient.get('/users/profile')).data.data.user
export const updateProfile = async (values) =>
  (await apiClient.put('/users/profile', values)).data.data.user
export const getAddresses = async () =>
  (await apiClient.get('/users/addresses')).data.data.addresses
export const addAddress = async (values) =>
  (await apiClient.post('/users/addresses', values)).data.data.address
export const updateAddress = async (id, values) =>
  (await apiClient.put(`/users/addresses/${id}`, values)).data.data.address
export const deleteAddress = async (id) =>
  (await apiClient.delete(`/users/addresses/${id}`)).data.data.addresses
