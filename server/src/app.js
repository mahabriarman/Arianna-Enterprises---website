import express from 'express'
import cors from 'cors'
import router from './routes/index.js'

const app = express()

// Enable CORS
app.use(cors())

// Parse JSON request bodies
app.use(express.json({ limit: '10mb' }))

// API routes
app.use('/api/v1', router)

export default app
