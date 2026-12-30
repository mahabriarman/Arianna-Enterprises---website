import cartRoutes from '../modules/cart/cartRoutes.js'
import productRoutes from '../modules/products/productRoutes.js'
import { Router } from 'express'
import authRoutes from '../modules/auth/authRoutes.js'
import userRoutes from '../modules/users/userRoutes.js'
import orderRoutes from '../modules/orders/orderRoutes.js'
import adminOrderRoutes from '../modules/orders/adminOrderRoutes.js'
import {
  customerBulkOrders,
  adminBulkOrders,
} from '../modules/bulk-orders/bulkOrderRoutes.js'
import ApiResponse from '../utils/apiResponse.js'
import { HTTP_STATUS } from '../utils/constants.js'

const router = Router()

router.use('/auth', authRoutes)
router.use('/cart', cartRoutes)
router.use('/products', productRoutes)
router.use('/users', userRoutes)
router.use('/orders', orderRoutes)
router.use('/admin/orders', adminOrderRoutes)
router.use('/bulk-orders', customerBulkOrders)
router.use('/admin/bulk-orders', adminBulkOrders)

router.get('/health', (req, res) => {
  const response = new ApiResponse(
    HTTP_STATUS.OK,
    'Arianna Enterprises API is running',
  )

  res.status(HTTP_STATUS.OK).json(response)
})

export default router
