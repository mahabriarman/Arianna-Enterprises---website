import { Router } from 'express'
import { authenticate, requireAdmin } from '../../middleware/authMiddleware.js'
import { getAdminOrder, getAdminOrders } from './adminOrderController.js'
import { updateOrderStatus } from './orderStatus.js'

const router = Router()

router.use(
  (req, res, next) => {
    res.set('Cache-Control', 'private, no-store')
    next()
  },
  authenticate,
  requireAdmin,
)

router.get('/', getAdminOrders)
router.get('/:id', getAdminOrder)
router.patch('/:id/status', updateOrderStatus)

export default router
