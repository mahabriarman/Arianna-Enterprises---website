import { Router } from 'express'
import { authenticate } from '../../middleware/authMiddleware.js'
import ApiError from '../../utils/apiError.js'
import { createOrder, getOrderById } from './orderController.js'

const router = Router()

router.use(authenticate, (req, res, next) => {
  if (req.user.role !== 'customer') {
    return next(
      new ApiError({
        statusCode: 403,
        code: 'CUSTOMER_REQUIRED',
        message: 'A customer account is required.',
      }),
    )
  }

  res.set('Cache-Control', 'private, no-store')
  next()
})

router.post('/', createOrder)
router.get('/:id', getOrderById)

export default router
