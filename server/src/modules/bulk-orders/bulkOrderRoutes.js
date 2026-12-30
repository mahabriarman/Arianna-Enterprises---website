import { Router } from 'express'
import { authenticate, requireAdmin } from '../../middleware/authMiddleware.js'
import ApiError from '../../utils/apiError.js'
import { createBulkOrder, listBulkOrders } from './bulkOrderController.js'

function privateResponse(req, res, next) {
  res.set('Cache-Control', 'private, no-store')
  next()
}

const customerBulkOrders = Router()
customerBulkOrders.post(
  '/',
  privateResponse,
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
  createBulkOrder,
)

const adminBulkOrders = Router()
adminBulkOrders.get(
  '/',
  privateResponse,
  authenticate,
  requireAdmin,
  listBulkOrders,
)

export { customerBulkOrders, adminBulkOrders }
