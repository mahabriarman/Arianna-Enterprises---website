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

function identifyViewer(req, res, next) {
  // Responses vary by role and must never be reused across sessions.
  res.set('Cache-Control', 'private, no-store')
  if (!req.headers.authorization) return next()
  return authenticate(req, res, next)
}

router.get('/', identifyViewer, getProducts)
router.get('/:id', identifyViewer, getProductById)

router.use(authenticate, requireAdmin)
router.post('/', createProduct)
router.put('/:id', updateProduct)
router.delete('/:id', deleteProduct)

export default router
