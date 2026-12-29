import { Router } from 'express'
import { authenticate, requireAdmin } from '../middleware/authMiddleware.js'
import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} from '../controllers/productController.js'

const router = Router()
router.use(authenticate, requireAdmin)
router.route('/').get(getProducts).post(createProduct)
router
  .route('/:id')
  .get(getProductById)
  .put(updateProduct)
  .delete(deleteProduct)

export default router
