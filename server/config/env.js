
require('dotenv').config()

const logger = require('../utils/logger')

const requiredVariables = ['MONGODB_URI']

const missingVariables = requiredVariables.filter(
  (variable) => !process.env[variable]
)

if (missingVariables.length > 0) {
  logger.error('Missing required environment variables', {
    variables: missingVariables
  })

  process.exit(1)
}

const config = {
  port: Number(process.env.PORT) || 5001,
  mongodbUri: process.env.MONGODB_URI,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || ''
}

if (!Number.isInteger(config.port) || config.port < 1 || config.port > 65535) {
  logger.error('Invalid PORT configuration')
  process.exit(1)
}

module.exports = config
