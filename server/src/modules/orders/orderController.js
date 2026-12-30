import Order from './Order.js'
import ApiError from '../../utils/apiError.js'
import ApiResponse from '../../utils/apiResponse.js'
import validateObjectId from '../../utils/validateObjectId.js'
import { orderDetails, orderSummary } from './orderDetails.js'
import { placeOrder } from './orderCheckout.js'

export async function createOrder(req, res) {
  const order = await placeOrder(
    req.user.userId,
    req.body,
    req.get('Idempotency-Key'),
  )
  res
    .status(201)
    .json(new ApiResponse(201, 'Order placed.', { order: orderSummary(order) }))
}

export async function getMyOrders(req, res) {
  const orders = await Order.find({ user: req.user.userId })
    .select(
      'createdAt status totalAmount products.product products.name products.quantity',
    )
    .sort({ createdAt: -1, _id: -1 })
    .populate('products.product', 'name')
    .lean()

  res.json(
    new ApiResponse(200, 'Orders retrieved.', {
      orders: orders.map((order) => ({
        ...orderSummary(order),
        products: order.products.map(({ product, name, quantity }) => ({
          name: name ?? product?.name ?? null,
          quantity,
        })),
      })),
    }),
  )
}

export async function getOrder(req, res) {
  const { id } = req.params
  if (!validateObjectId(id)) {
    throw new ApiError({
      statusCode: 400,
      code: 'INVALID_ID',
      message: 'Invalid order ID.',
    })
  }

  const order = await Order.findOne({ _id: id, user: req.user.userId })
    .select('createdAt status totalAmount deliveryAddress products')
    .populate('products.product', 'name imageUrl')
    .lean()

  if (!order) {
    throw new ApiError({
      statusCode: 404,
      code: 'ORDER_NOT_FOUND',
      message: 'Order not found.',
    })
  }

  res.json(
    new ApiResponse(200, 'Order retrieved.', {
      order: orderDetails(order),
    }),
  )
}
