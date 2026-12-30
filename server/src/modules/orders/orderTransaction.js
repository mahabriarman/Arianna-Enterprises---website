import Order from './Order.js'
import ApiError from '../../utils/apiError.js'

export async function orderTransaction(operation) {
  try {
    return await Order.db.transaction(operation, {
      readConcern: { level: 'snapshot' },
      writeConcern: { w: 'majority' },
    })
  } catch (error) {
    if (
      error.code === 20 &&
      /transaction numbers are only allowed/i.test(error.message)
    ) {
      throw new ApiError({
        statusCode: 503,
        code: 'ORDER_TRANSACTIONS_UNAVAILABLE',
        message:
          'Order processing requires a MongoDB replica set or sharded cluster.',
      })
    }
    throw error
  }
}
