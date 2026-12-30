import Order from './Order.js'
import ApiError from '../../utils/apiError.js'
import ApiResponse from '../../utils/apiResponse.js'
import validateObjectId from '../../utils/validateObjectId.js'
import { orderSummary } from './orderDetails.js'

export const orderStatuses = Order.schema.path('status').enumValues

const transitions = new Map([
  ['Pending', ['Confirmed', 'Cancelled']],
  ['Confirmed', ['Processing', 'Cancelled']],
  ['Processing', ['Shipped', 'Cancelled']],
  ['Shipped', ['Delivered']],
])

export const allowedOrderStatuses = (status) => transitions.get(status) ?? []

export async function updateOrderStatus(req, res) {
  const { id } = req.params
  if (!validateObjectId(id)) {
    throw new ApiError({
      statusCode: 400,
      code: 'INVALID_ID',
      message: 'Invalid order ID.',
    })
  }

  const body = req.body
  const expected = req.get('X-Expected-Order-Status')
  if (
    !body ||
    Object.keys(body).length !== 1 ||
    !Object.hasOwn(body, 'status') ||
    !orderStatuses.includes(body.status) ||
    (expected !== undefined && !orderStatuses.includes(expected))
  ) {
    throw new ApiError({
      statusCode: 400,
      code: 'INVALID_ORDER_STATUS',
      message: 'Provide a valid order status.',
    })
  }

  const current = await Order.findById(id).select('status').lean()
  if (!current) {
    throw new ApiError({
      statusCode: 404,
      code: 'ORDER_NOT_FOUND',
      message: 'Order not found.',
    })
  }

  const conflict = () =>
    new ApiError({
      statusCode: 409,
      code: 'ORDER_STATUS_CONFLICT',
      message:
        'The order status changed. Review the current order status and try again.',
    })
  if (expected !== undefined && current.status !== expected) throw conflict()
  if (!allowedOrderStatuses(current.status).includes(body.status)) {
    throw new ApiError({
      statusCode: 409,
      code: 'INVALID_STATUS_TRANSITION',
      message: `Cannot change an order from ${current.status} to ${body.status}.`,
    })
  }

  // The predicate prevents two requests that read the same status from both winning.
  const updated = await Order.findOneAndUpdate(
    { _id: id, status: current.status },
    { $set: { status: body.status } },
    { returnDocument: 'after', runValidators: true },
  )
    .select('createdAt status totalAmount')
    .lean()
  if (!updated) throw conflict()

  res.json(
    new ApiResponse(200, 'Order status updated.', {
      order: orderSummary(updated),
      allowedStatuses: allowedOrderStatuses(updated.status),
    }),
  )
}
