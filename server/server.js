
require('dotenv').config()

const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const logger = require('./utils/logger')
const config = require('./config/env')
const client = require('prom-client')

const fitnessRoutes = require('./routes/fitness')
const workoutRoutes = require('./routes/workouts')
const nutritionRoutes = require('./routes/nutrition')
const sleepRoutes = require('./routes/sleep')
const weightRoutes = require('./routes/weight')

const app = express()

// Prometheus metrics
const register = new client.Registry()

client.collectDefaultMetrics({
  register,
  prefix: 'paceledger_'
})

const httpRequestsTotal = new client.Counter({
  name: 'paceledger_http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code'],
  registers: [register]
})

const httpRequestDuration = new client.Histogram({
  name: 'paceledger_http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.1, 0.3, 0.5, 1, 2, 5],
  registers: [register]
})

// Collect HTTP request metrics
app.use((req, res, next) => {
  const start = process.hrtime.bigint()

  res.on('finish', () => {
    if (req.path === '/metrics') return

    const duration = Number(process.hrtime.bigint() - start) / 1e9
    const route = req.route?.path
      ? `${req.baseUrl}${req.route.path}`
      : req.path

    const labels = {
      method: req.method,
      route,
      status_code: String(res.statusCode)
    }

    httpRequestsTotal.inc(labels)
    httpRequestDuration.observe(labels, duration)
  })

  next()
})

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

// Prometheus metrics endpoint
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType)
  res.end(await register.metrics())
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
