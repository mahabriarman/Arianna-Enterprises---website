class ApiError extends Error {
  constructor({
    message = 'Something went wrong',
    statusCode = 500,
    code = 'INTERNAL_SERVER_ERROR',
    errors = [],
  } = {}) {
    super(message)

    this.name = 'ApiError'
    this.statusCode = statusCode
    this.code = code
    this.errors = errors
    this.isOperational = true

    Error.captureStackTrace(this, this.constructor)
  }
}

export default ApiError
