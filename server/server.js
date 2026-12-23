
require('dotenv').config()

const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const logger = require('./utils/logger')
const config = require('./config/env')

const fitnessRoutes = require('./routes/fitness')
const workoutRoutes = require('./routes/workouts')
const nutritionRoutes = require('./routes/nutrition')
const sleepRoutes = require('./routes/sleep')
const weightRoutes = require('./routes/weight')

const app = express()
const PORT = config.port

// Request logging middleware
app.use((req, res, next) => {
  const start = Date.now()

  res.on('finish', () => {
    logger.info('HTTP Request', {
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      duration: `${Date.now() - start}ms`
    })
  })

  next()
})

// Root route
app.get('/', (req, res) => {
  res.send('PaceLedger backend is alive!')
})

// CORS configuration
const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  config.clientUrl
].filter(Boolean)

app.use(cors({
  origin: allowedOrigins
}))

app.use(express.json({ limit: '100kb' }))

// Health check
app.get('/api/health', (req, res) => {
  const isDatabaseConnected = mongoose.connection.readyState === 1

  res.status(isDatabaseConnected ? 200 : 503).json({
    status: isDatabaseConnected ? 'ok' : 'error',
    database: isDatabaseConnected ? 'connected' : 'disconnected',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  })
})

// API routes
app.use('/api/fitness', fitnessRoutes)
app.use('/api/workouts', workoutRoutes)
app.use('/api/nutrition', nutritionRoutes)
app.use('/api/sleep', sleepRoutes)
app.use('/api/weight', weightRoutes)

// Start server
async function startServer() {
  try {
    await mongoose.connect(config.mongodbUri)
    logger.info('MongoDB connected successfully')

    server = app.listen(PORT, () => {
      logger.info(`PaceLedger API running on port ${PORT}`)
    })
  } catch (error) {
    logger.error('Database connection failed', {
      message: error.message,
      stack: error.stack
    })

    process.exit(1)
  }
}

let server

async function shutdown(signal) {
  logger.info(`${signal} received. Shutting down gracefully...`)

  if (server) {
    server.close(async () => {
      try {
        await mongoose.connection.close()
        logger.info('MongoDB connection closed')
        logger.info('Server shutdown complete')
        process.exit(0)
      } catch (error) {
        logger.error('Error during shutdown', {
          message: error.message
        })
        process.exit(1)
      }
    })
  } else {
    await mongoose.connection.close()
    process.exit(0)
  }
}

process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))

startServer()
