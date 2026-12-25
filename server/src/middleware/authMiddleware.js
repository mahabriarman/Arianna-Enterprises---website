import { verifyAuthToken } from '../utils/auth.js'

const createAuthError = (message, statusCode = 401) => {
  const error = new Error(message)
  error.statusCode = statusCode
  return error
}

export const authenticate = (req, res, next) => {
  try {
    const authorizationHeader = req.headers.authorization

    if (!authorizationHeader?.startsWith('Bearer ')) {
      return next(createAuthError('Authentication token is required'))
    }

    const token = authorizationHeader.split(' ')[1]

    if (!token) {
      return next(createAuthError('Authentication token is required'))
    }

    req.user = verifyAuthToken(token)

    return next()
  } catch {
    return next(createAuthError('Invalid or expired authentication token'))
  }
}

export const requireAdmin = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return next(createAuthError('Admin access is required', 403))
  }

  return next()
}