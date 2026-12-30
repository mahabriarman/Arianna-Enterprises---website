import User from '../modules/users/User.js'
import ApiError from '../utils/apiError.js'
import { verifyAuthToken } from '../utils/auth.js'

export const authenticate = async (req, res, next) => {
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

  const token = authorizationHeader.slice(7).trim()

  if (!token) {
    return next(
      new ApiError({
        message: 'Authentication token is required',
        statusCode: 401,
        code: 'AUTHENTICATION_REQUIRED',
      }),
    )
  }

  let payload

  try {
    payload = verifyAuthToken(token)
  } catch {
    return next(
      new ApiError({
        message: 'Invalid or expired authentication token',
        statusCode: 401,
        code: 'INVALID_TOKEN',
      }),
    )
  }

  try {
    const user = await User.findById(payload.userId).select('+tokenVersion')
    if (!user) {
      return next(
        new ApiError({
          message: 'User account no longer exists',
          statusCode: 401,
          code: 'USER_NOT_FOUND',
        }),
      )
    }
    if (payload.tokenVersion !== (user.tokenVersion ?? 0)) {
      return next(
        new ApiError({
          message: 'Session expired. Please log in again.',
          statusCode: 401,
          code: 'SESSION_EXPIRED',
        }),
      )
    }
    req.user = {
      userId: user._id.toString(),
      role: user.role,
    }

    return next()
  } catch (error) {
    return next(error)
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
