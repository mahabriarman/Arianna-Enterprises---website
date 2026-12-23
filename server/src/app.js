import express from 'express'
import cors from 'cors'
import router from './routes/index.js'
import notFound from './middleware/notFound.js'
import errorHandler from './middleware/errorHandler.js'

const app = express()

// Enable CORS
app.use(cors())

// Parse JSON request bodies
app.use(express.json({ limit: '10mb' }))

// API routes
app.use('/api/v1', router)

// Handle unknown routes
app.use(notFound)

// Global error handler
app.use(errorHandler)

export default app
