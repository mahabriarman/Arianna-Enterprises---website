import { Router } from 'express'

const router = Router()

// Health check route
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Arianna Enterprises API is running',
  })
})

export default router
