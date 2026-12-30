import cartRoutes from './modules/cart/cartRoutes.js'
import productRoutes from './modules/products/productRoutes.js'
import express from 'express'
import cors from 'cors'
import { env } from './config/env.js'
import router from './routes/index.js'
import userRoutes from './modules/users/userRoutes.js'
import orderRoutes from './modules/orders/orderRoutes.js'
import adminOrderRoutes from './modules/orders/adminOrderRoutes.js'
import {
  customerBulkOrders,
  adminBulkOrders,
} from './modules/bulk-orders/bulkOrderRoutes.js'
import notFound from './middleware/notFound.js'
import errorHandler from './middleware/errorHandler.js'

const app = express()

// Enable CORS
app.disable('x-powered-by')
app.use(
  cors({ origin: env.NODE_ENV === 'production' ? env.CLIENT_ORIGINS : '*' }),
)

// Parse JSON request bodies
app.use(express.json({ limit: '10mb' }))

// API routes
app.use('/api/v1', router)
app.use('/api/cart', cartRoutes)
app.use('/api/products', productRoutes)
app.use('/api/users', userRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/admin/orders', adminOrderRoutes)
app.use('/api/bulk-orders', customerBulkOrders)
app.use('/api/admin/bulk-orders', adminBulkOrders)

// Handle unknown routes
app.use(notFound)

// Global error handler
app.use(errorHandler)

export default app
