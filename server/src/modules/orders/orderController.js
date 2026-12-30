import mongoose from 'mongoose'
import Order from './Order.js'
import Cart from '../cart/Cart.js'
import Product from '../products/Product.js'
import User from '../users/User.js'
import ApiError from '../../utils/apiError.js'
import ApiResponse from '../../utils/apiResponse.js'
import asyncHandler from '../../utils/asyncHandler.js'
import validateObjectId from '../../utils/validateObjectId.js'

function badRequest(message, code = 'INVALID_ORDER') {
  return new ApiError({ statusCode: 400, code, message })
}

function validateAddressId(id) {
  if (typeof id !== 'string' || !validateObjectId(id)) {
    throw badRequest('Select a valid delivery address.', 'INVALID_ADDRESS')
  }
}

export const createOrder = asyncHandler(async (req, res) => {
  const { addressId } = req.body ?? {}

  validateAddressId(addressId)

  const session = await mongoose.startSession()
  let createdOrder

  try {
    await session.withTransaction(async () => {
      const user = await User.findById(req.user.userId).session(session)

      if (!user) {
        throw new ApiError({
          statusCode: 404,
          code: 'USER_NOT_FOUND',
          message: 'Customer account not found.',
        })
      }

      const address = user.addresses.id(addressId)

      if (!address) {
        throw new ApiError({
          statusCode: 404,
          code: 'ADDRESS_NOT_FOUND',
          message: 'Delivery address not found.',
        })
      }

      const cart = await Cart.findOne({ user: user._id }).session(session)

      if (!cart || cart.items.length === 0) {
        throw badRequest('Your cart is empty.', 'EMPTY_CART')
      }

      const productIds = [
        ...new Set(cart.items.map((item) => item.product.toString())),
      ]

      const products = await Product.find({
        _id: { $in: productIds },
        isActive: true,
      }).session(session)

      const productMap = new Map(
        products.map((product) => [product._id.toString(), product]),
      )

      const quantities = new Map()

      for (const item of cart.items) {
        const productId = item.product.toString()
        const product = productMap.get(productId)

        if (!product) {
          throw badRequest(
            'A product in your cart is no longer available.',
            'PRODUCT_UNAVAILABLE',
          )
        }

        if (
          !product.sizes.includes(item.size) ||
          !product.colours.includes(item.colour)
        ) {
          throw badRequest(
            'A selected product size or colour is no longer available.',
            'INVALID_PRODUCT_VARIANT',
          )
        }

        quantities.set(
          productId,
          (quantities.get(productId) ?? 0) + item.quantity,
        )
      }

      let totalPaise = 0

      const orderedProducts = cart.items.map((item) => {
        const product = productMap.get(item.product.toString())
        const unitPricePaise = Math.round(product.price * 100)
        totalPaise += unitPricePaise * item.quantity

        if (!Number.isSafeInteger(totalPaise)) {
          throw badRequest('Order total is too large.')
        }

        return {
          product: product._id,
          quantity: item.quantity,
          size: item.size,
          colour: item.colour,
          price: unitPricePaise / 100,
        }
      })

      for (const [productId, quantity] of quantities) {
        const result = await Product.updateOne(
          {
            _id: productId,
            isActive: true,
            stock: { $gte: quantity },
          },
          { $inc: { stock: -quantity } },
          { session },
        )

        if (result.modifiedCount !== 1) {
          throw new ApiError({
            statusCode: 409,
            code: 'INSUFFICIENT_STOCK',
            message: 'A product does not have enough stock.',
          })
        }
      }

      const [order] = await Order.create(
        [
          {
            user: user._id,
            customer: {
              name: user.name,
              email: user.email,
              phone: user.phone ?? '',
            },
            products: orderedProducts,
            totalAmount: totalPaise / 100,
            deliveryAddress: {
              label: address.label ?? '',
              line1: address.line1,
              line2: address.line2 ?? '',
              city: address.city,
              state: address.state,
              postalCode: address.postalCode,
              country: address.country,
            },
            status: 'Pending',
          },
        ],
        { session },
      )

      cart.items = []
      await cart.save({ session })

      createdOrder = order
    })

    res.status(201).json(
      new ApiResponse(201, 'Order placed successfully.', {
        order: createdOrder,
      }),
    )
  } finally {
    await session.endSession()
  }
})

export const getOrderById = asyncHandler(async (req, res) => {
  if (!validateObjectId(req.params.id)) {
    throw badRequest('Invalid order ID.', 'INVALID_ID')
  }

  const order = await Order.findOne({
    _id: req.params.id,
    user: req.user.userId,
  }).populate('products.product', 'name imageUrl')

  if (!order) {
    throw new ApiError({
      statusCode: 404,
      code: 'ORDER_NOT_FOUND',
      message: 'Order not found.',
    })
  }

  res.json(new ApiResponse(200, 'Order retrieved.', { order }))
})
