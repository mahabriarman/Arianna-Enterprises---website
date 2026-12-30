import dotenv from 'dotenv'

dotenv.config()

const requiredEnvVariables = ['PORT', 'MONGODB_URI', 'JWT_SECRET']
for (const variable of requiredEnvVariables) {
  if (!process.env[variable]) {
    throw new Error(`Missing required environment variable: ${variable}`)
  }
}

const port = Number(process.env.PORT)

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be a valid number between 1 and 65535')
}

const mode = process.env.NODE_ENV || 'development'
if (!['development', 'production', 'test'].includes(mode))
  throw new Error('NODE_ENV must be development, production or test')
const production = mode === 'production'
const origins = (process.env.CLIENT_ORIGINS ?? '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)
if (
  production &&
  (!origins.length ||
    origins.some(
      (origin) =>
        !URL.canParse(origin) ||
        new URL(origin).origin !== origin ||
        !/^https?:/.test(origin),
    ))
) {
  throw new Error(
    'CLIENT_ORIGINS must contain the allowed frontend origins in production',
  )
}
if (
  production &&
  (process.env.JWT_SECRET.length < 32 ||
    process.env.JWT_SECRET === 'replace_with_a_long_random_secret')
) {
  throw new Error('Configure a strong JWT_SECRET in production')
}
if (!/^mongodb(?:\+srv)?:\/\//.test(process.env.MONGODB_URI))
  throw new Error('MONGODB_URI must be a MongoDB connection string')

export const env = {
  CLIENT_ORIGINS: origins,
  PORT: port,
  NODE_ENV: mode,
  MONGODB_URI: process.env.MONGODB_URI,
  JWT_SECRET: process.env.JWT_SECRET,
}
