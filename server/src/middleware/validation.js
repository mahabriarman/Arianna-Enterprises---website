import ApiError from '../utils/apiError.js'
import { HTTP_STATUS } from '../utils/constants.js'

const validate = (validationFn) => {
  return (req, res, next) => {
    const errors = validationFn(req)

    if (errors && errors.length > 0) {
      return next(
        new ApiError({
          message: 'Request validation failed',
          statusCode: HTTP_STATUS.BAD_REQUEST,
          code: 'VALIDATION_ERROR',
          errors,
        }),
      )
    }

    next()
  }
}

export default validate
