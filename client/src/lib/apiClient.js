import axios from 'axios'
import { authStorage } from './authStorage.js'
import normalizeApiError from './apiError.js'
import env from '../utils/env.js'

const apiClient = axios.create({
  baseURL: env.API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use(
  (config) => {
    const token = authStorage.getToken()

    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    return config
  },
  (error) => Promise.reject(error),
)

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const token = authStorage.getToken()
    if (
      error.response?.status === 401 &&
      token &&
      error.config?.headers?.Authorization === 'Bearer ' + token &&
      ['INVALID_TOKEN', 'SESSION_EXPIRED', 'USER_NOT_FOUND'].includes(
        error.response.data?.code,
      )
    ) {
      authStorage.removeToken()
      window.dispatchEvent(new Event('auth-session-expired'))
    }
    return Promise.reject(normalizeApiError(error))
  },
)

export default apiClient
