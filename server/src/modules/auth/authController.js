import User from '../users/User.js'
import ApiError from '../../utils/apiError.js'
import {
  comparePassword,
  createAuthToken,
  hashPassword,
} from '../../utils/auth.js'

const getSafeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
})

export const register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body ?? {}

    if (
      typeof name !== 'string' ||
      !name.trim() ||
      typeof email !== 'string' ||
      !email.trim() ||
      typeof password !== 'string' ||
      !password ||
      (phone != null && typeof phone !== 'string')
    ) {
      return next(
        new ApiError({
          message: 'Name, email and password are required',
          statusCode: 400,
          code: 'AUTH_FIELDS_REQUIRED',
        }),
      )
    }

    if (password.length < 8) {
      return next(
        new ApiError({
          message: 'Password must be at least 8 characters',
          statusCode: 400,
          code: 'INVALID_PASSWORD',
        }),
      )
    }

    const normalizedEmail = email.trim().toLowerCase()

    const existingUser = await User.findOne({ email: normalizedEmail })

    if (existingUser) {
      return next(
        new ApiError({
          message: 'An account with this email already exists',
          statusCode: 409,
          code: 'EMAIL_ALREADY_EXISTS',
        }),
      )
    }

    const hashedPassword = await hashPassword(password)

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone: phone?.trim(),
      role: 'customer',
    })

    const token = createAuthToken(user)

    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: {
        user: getSafeUser(user),
        token,
      },
    })
  } catch (error) {
    return next(error)
  }
}

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body ?? {}

    if (
      typeof email !== 'string' ||
      !email.trim() ||
      typeof password !== 'string' ||
      !password
    ) {
      return next(
        new ApiError({
          message: 'Email and password are required',
          statusCode: 400,
          code: 'AUTH_FIELDS_REQUIRED',
        }),
      )
    }

    const normalizedEmail = email.trim().toLowerCase()

    const user = await User.findOne({ email: normalizedEmail }).select(
      '+password +tokenVersion',
    )

    if (!user) {
      return next(
        new ApiError({
          message: 'Invalid email or password',
          statusCode: 401,
          code: 'INVALID_CREDENTIALS',
        }),
      )
    }

    const passwordMatches = await comparePassword(password, user.password)

    if (!passwordMatches) {
      return next(
        new ApiError({
          message: 'Invalid email or password',
          statusCode: 401,
          code: 'INVALID_CREDENTIALS',
        }),
      )
    }

    const token = createAuthToken(user)

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: getSafeUser(user),
        token,
      },
    })
  } catch (error) {
    return next(error)
  }
}

export const getCurrentUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.userId)

    if (!user) {
      return next(
        new ApiError({
          message: 'User not found',
          statusCode: 404,
          code: 'USER_NOT_FOUND',
        }),
      )
    }

    return res.status(200).json({
      success: true,
      message: 'Current user fetched successfully',
      data: {
        user: getSafeUser(user),
      },
    })
  } catch (error) {
    return next(error)
  }
}

export const logout = async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user.userId, {
      $inc: { tokenVersion: 1 },
    })

    return res.status(200).json({
      success: true,
      message: 'Logout successful',
    })
  } catch (error) {
    return next(error)
  }
}
