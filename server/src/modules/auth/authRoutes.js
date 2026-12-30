import { Router } from 'express'
import { getCurrentUser, login, logout, register } from './authController.js'
import { authenticate } from '../../middleware/authMiddleware.js'

const router = Router()

// Limit bcrypt work per connection address. Express trusts the socket peer by default.
const attempts = new Map()
const windowMs = 60_000
setInterval(() => {
  const now = Date.now()
  for (const [ip, entry] of attempts)
    if (entry.until <= now) attempts.delete(ip)
}, windowMs).unref()

function limitLogin(req, res, next) {
  const now = Date.now()
  let entry = attempts.get(req.ip)
  if (!entry || entry.until <= now) {
    entry = { count: 0, until: now + windowMs }
    attempts.set(req.ip, entry)
  }
  if (++entry.count <= 15) return next()
  res.set('Retry-After', String(Math.ceil((entry.until - now) / 1000)))
  return res.status(429).json({
    success: false,
    code: 'LOGIN_RATE_LIMIT',
    message: 'Too many login attempts. Try again in a minute.',
    errors: [],
  })
}

router.use((_req, res, next) => {
  res.set('Cache-Control', 'private, no-store')
  next()
})
router.post('/register', register)
router.post('/login', limitLogin, login)
router.get('/me', authenticate, getCurrentUser)
router.post('/logout', authenticate, logout)
export default router
