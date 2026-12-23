import { HTTP_STATUS, API_MESSAGES } from '../utils/constants.js'
import ApiError from '../utils/apiError.js'

const notFound = (req, res, next) => {
  next(
    new ApiError({
      message: API_MESSAGES.ROUTE_NOT_FOUND,
      statusCode: HTTP_STATUS.NOT_FOUND,
      code: 'ROUTE_NOT_FOUND',
    }),
  )
}

export default notFound
