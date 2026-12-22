import app from './app.js'
import { connectDatabase } from './config/database.js'
import { env } from './config/env.js'
import mongoose from 'mongoose'

const startServer = async () => {
  try {
    await connectDatabase()

    const server = app.listen(env.PORT, () => {
      console.log(`Server running on port ${env.PORT}`)
    })

    let isShuttingDown = false

    // Handle server startup errors
    server.on('error', async (error) => {
      if (error.code === 'EADDRINUSE') {
        console.error(`Port ${env.PORT} is already in use.`)
      } else {
        console.error('Server error:', error.message)
      }

      try {
        await mongoose.disconnect()
        console.log('MongoDB disconnected after server startup failure')
      } catch (disconnectError) {
        console.error('MongoDB disconnect failed:', disconnectError.message)
      }

      process.exit(1)
    })

    // Graceful shutdown
    const shutdown = async () => {
      if (isShuttingDown) return

      isShuttingDown = true
      console.log('Shutting down server...')

      server.close(async () => {
        try {
          await mongoose.connection.close()
          console.log('MongoDB connection closed')
          console.log('Server closed successfully')
          process.exit(0)
        } catch (error) {
          console.error('Shutdown error:', error.message)
          process.exit(1)
        }
      })
    }

    process.on('SIGINT', shutdown)
    process.on('SIGTERM', shutdown)
  } catch (error) {
    console.error('Server startup failed:', error.message)

    try {
      await mongoose.disconnect()
    } catch (disconnectError) {
      console.error('MongoDB disconnect failed:', disconnectError.message)
    }

    process.exit(1)
  }
}

startServer()
