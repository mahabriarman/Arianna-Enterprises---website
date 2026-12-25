import User from '../models/User.js'
import {
  comparePassword,
  createAuthToken,
  hashPassword,
} from '../utils/auth.js'

const getSafeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
})

export const register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body

    if (!name || !email || !password) {
      const error = new Error('Name, email and password are required')
      error.statusCode = 400
      return next(error)
    }

    if (password.length < 8) {
      const error = new Error('Password must be at least 8 characters')
      error.statusCode = 400
      return next(error)
    }

    const normalizedEmail = email.trim().toLowerCase()

    const existingUser = await User.findOne({ email: normalizedEmail })

    if (existingUser) {
      const error = new Error('An account with this email already exists')
      error.statusCode = 409
      return next(error)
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
    const { email, password } = req.body

    if (!email || !password) {
      const error = new Error('Email and password are required')
      error.statusCode = 400
      return next(error)
    }

    const normalizedEmail = email.trim().toLowerCase()

    const user = await User.findOne({ email: normalizedEmail }).select(
      '+password',
    )

    if (!user) {
      const error = new Error('Invalid email or password')
      error.statusCode = 401
      return next(error)
    }

    const passwordMatches = await comparePassword(password, user.password)

    if (!passwordMatches) {
      const error = new Error('Invalid email or password')
      error.statusCode = 401
      return next(error)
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
      const error = new Error('User not found')
      error.statusCode = 404
      return next(error)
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

export const logout = (req, res) => {
  return res.status(200).json({
    success: true,
    message: 'Logout successful',
  })
}