import Order from './Order.js'
import User from '../users/User.js'
import ApiError from '../../utils/apiError.js'
import ApiResponse from '../../utils/apiResponse.js'
import validateObjectId from '../../utils/validateObjectId.js'
import { orderDetails, orderSummary } from './orderDetails.js'

import {
  allowedOrderStatuses,
  orderStatuses as statuses,
} from './orderStatus.js'

export async function getAdminOrders(req, res) {
  const { search = '', status = '' } = req.query
  if (
    Object.keys(req.query).some(
      (key) => key !== 'search' && key !== 'status',
    ) ||
    typeof search !== 'string' ||
    search.length > 254 ||
    [...search].some(
      (character) =>
        character.charCodeAt(0) < 32 || character.charCodeAt(0) === 127,
    ) ||
    typeof status !== 'string' ||
    (status !== '' && !statuses.includes(status))
  ) {
    throw new ApiError({
      statusCode: 400,
      code: 'INVALID_ORDER_FILTER',
      message:
        'Provide a valid order ID or customer email search and order status.',
    })
  }

  const filter = {}
  if (status) filter.status = status
  const term = search.trim()
  if (term) {
    if (validateObjectId(term)) {
      filter._id = term
    } else {
      const email = new RegExp(RegExp.escape(term), 'i')
      const users = await User.find({ email }).distinct('_id')
      filter.$or = [
        { user: { $in: users } },
        { 'customerSnapshot.email': email },
      ]
    }
  }

  const orders = await Order.find(filter)
    .select('createdAt status totalAmount user customerSnapshot')
    .sort({ createdAt: -1, _id: -1 })
    .populate('user', 'name email')
    .lean()

  res.json(
    new ApiResponse(200, 'Orders retrieved.', {
      statuses,
      orders: orders.map((order) => {
        const customer = order.customerSnapshot ?? order.user
        return {
          ...orderSummary(order),
          customer: customer
            ? { name: customer.name, email: customer.email }
            : null,
        }
      }),
    }),
  )
}

export async function getAdminOrder(req, res) {
  const { id } = req.params
  if (!validateObjectId(id)) {
    throw new ApiError({
      statusCode: 400,
      code: 'INVALID_ID',
      message: 'Invalid order ID.',
    })
  }

  const order = await Order.findById(id)
    .select(
      'createdAt status totalAmount deliveryAddress products user customerSnapshot',
    )
    .populate('user', 'name email phone')
    .populate('products.product', 'name imageUrl')
    .lean()

  if (!order) {
    throw new ApiError({
      statusCode: 404,
      code: 'ORDER_NOT_FOUND',
      message: 'Order not found.',
    })
  }

  const customer = order.customerSnapshot ?? order.user
  res.json(
    new ApiResponse(200, 'Order retrieved.', {
      allowedStatuses: allowedOrderStatuses(order.status),
      order: {
        ...orderDetails(order),
        customer: customer
          ? {
              name: customer.name,
              email: customer.email,
              phone: customer.phone ?? null,
            }
          : null,
      },
    }),
  )
}
