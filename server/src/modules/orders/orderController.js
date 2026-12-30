import Order from './Order.js'
import ApiError from '../../utils/apiError.js'
import ApiResponse from '../../utils/apiResponse.js'
import validateObjectId from '../../utils/validateObjectId.js'

function summary(order) {
  return {
    _id: order._id,
    createdAt: order.createdAt,
    status: order.status,
    totalAmount: order.totalAmount,
  }
}

export async function getMyOrders(req, res) {
  const orders = await Order.find({ user: req.user.userId })
    .select('createdAt status totalAmount products.product products.quantity')
    .sort({ createdAt: -1, _id: -1 })
    .populate('products.product', 'name')
    .lean()

  res.json(
    new ApiResponse(200, 'Orders retrieved.', {
      orders: orders.map((order) => ({
        ...summary(order),
        products: order.products.map(({ product, quantity }) => ({
          name: product?.name ?? null,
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
      order: {
        ...summary(order),
        deliveryAddress: order.deliveryAddress,
        products: order.products.map(
          ({ product, quantity, size, colour, price }) => ({
            name: product?.name ?? null,
            imageUrl: product?.imageUrl ?? null,
            quantity,
            size,
            colour,
            price,
          }),
        ),
      },
    }),
  )
}
