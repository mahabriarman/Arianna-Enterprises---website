import { Router } from 'express'
import { authenticate } from '../../middleware/authMiddleware.js'
import ApiError from '../../utils/apiError.js'
import { createOrder, getMyOrders, getOrder } from './orderController.js'

const router = Router()

router.use(
  (req, res, next) => {
    res.set('Cache-Control', 'private, no-store')
    next()
  },
  authenticate,
  (req, res, next) => {
    if (req.user.role === 'customer') return next()
    next(
      new ApiError({
        statusCode: 403,
        code: 'CUSTOMER_REQUIRED',
        message: 'A customer account is required.',
      }),
    )
  },
)

router.get('/my-orders', getMyOrders)
router.post('/', createOrder)
router.get('/:id', getOrder)

export default router
