import ApiError from '../utils/apiError.js'
import { verifyAuthToken } from '../utils/auth.js'

export const authenticate = (req, res, next) => {
  try {
    const authorizationHeader = req.headers.authorization

    if (!authorizationHeader?.startsWith('Bearer ')) {
      return next(
        new ApiError({
          message: 'Authentication token is required',
          statusCode: 401,
          code: 'AUTHENTICATION_REQUIRED',
        }),
      )
    }

    const token = authorizationHeader.split(' ')[1]

    if (!token) {
      return next(
        new ApiError({
          message: 'Authentication token is required',
          statusCode: 401,
          code: 'AUTHENTICATION_REQUIRED',
        }),
      )
    }

    req.user = verifyAuthToken(token)

    return next()
  } catch {
    return next(
      new ApiError({
        message: 'Invalid or expired authentication token',
        statusCode: 401,
        code: 'INVALID_TOKEN',
      }),
    )
  }
}

export const requireAdmin = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return next(
      new ApiError({
        message: 'Admin access is required',
        statusCode: 403,
        code: 'ADMIN_ACCESS_REQUIRED',
      }),
    )
  }

  return next()
}