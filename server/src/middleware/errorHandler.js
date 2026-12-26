import mongoose from 'mongoose'
import ApiError from '../utils/apiError.js'
import { HTTP_STATUS, API_MESSAGES } from '../utils/constants.js'

const errorHandler = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error)
  }
  let statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR
  let message = API_MESSAGES.INTERNAL_SERVER_ERROR
  let code = 'INTERNAL_SERVER_ERROR'
  let errors = []

  if (error instanceof ApiError) {
    statusCode = error.statusCode
    message = error.message
    code = error.code
    errors = error.errors
  } else if (error.type === 'entity.parse.failed') {
    statusCode = HTTP_STATUS.BAD_REQUEST
    message = 'Invalid JSON request body'
    code = 'INVALID_JSON'
  } else if (error instanceof mongoose.Error.ValidationError) {
    statusCode = HTTP_STATUS.BAD_REQUEST
    message = 'Validation failed'
    code = 'VALIDATION_ERROR'
    errors = Object.values(error.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }))
  } else if (error instanceof mongoose.Error.VersionError) {
    statusCode = 409
    message = 'Your information changed. Refresh and try again.'
    code = 'UPDATE_CONFLICT'
  } else if (error instanceof mongoose.Error.CastError) {
    statusCode = HTTP_STATUS.BAD_REQUEST
    message = 'Invalid resource identifier'
    code = 'INVALID_ID'
  }

  if (statusCode >= HTTP_STATUS.INTERNAL_SERVER_ERROR) {
    console.error(error)
  }

  res.status(statusCode).json({
    success: false,
    message,
    code,
    errors,
    ...(process.env.NODE_ENV === 'development' && {
      stack: error.stack,
    }),
  })
}

export default errorHandler
