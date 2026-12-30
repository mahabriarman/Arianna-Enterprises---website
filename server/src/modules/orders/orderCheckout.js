import Order from './Order.js'
import Cart from '../cart/Cart.js'
import User from '../users/User.js'
import Product from '../products/Product.js'
import ApiError from '../../utils/apiError.js'
import validateObjectId from '../../utils/validateObjectId.js'
import {
  checkoutToken,
  quantitiesByProduct,
  unitPaise,
  variantExists,
} from '../cart/cartPricing.js'
import { orderTransaction } from './orderTransaction.js'

const uuid =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function fail(statusCode, code, message) {
  throw new ApiError({ statusCode, code, message })
}

export async function placeOrder(user, body, key) {
  if (
    !body ||
    Object.keys(body).length !== 2 ||
    typeof body.addressId !== 'string' ||
    !validateObjectId(body.addressId) ||
    typeof body.checkoutToken !== 'string' ||
    !/^[0-9a-f]{64}$/.test(body.checkoutToken) ||
    typeof key !== 'string' ||
    !uuid.test(key)
  ) {
    fail(
      400,
      'INVALID_CHECKOUT',
      'Provide a saved address, a reviewed cart and a valid idempotency key.',
    )
  }

  const addressId = body.addressId.toLowerCase()
  const filter = { user, 'checkout.key': key.toLowerCase() }
  const existing = (session) =>
    Order.findOne(filter)
      .select('+checkout')
      .session(session ?? null)
  function replay(order) {
    if (
      order.checkout.token !== body.checkoutToken ||
      String(order.checkout.address) !== addressId
    ) {
      fail(
        409,
        'CHECKOUT_KEY_REUSED',
        'This checkout key belongs to a different order request.',
      )
    }
    return order
  }

  try {
    return await orderTransaction(async (session) => {
      const previous = await existing(session)
      if (previous) return replay(previous)

      const cart = await Cart.findOne({ user }).session(session)
      if (!cart?.items.length) fail(409, 'EMPTY_CART', 'Your cart is empty.')
      const customer = await User.findById(user)
        .select('name email phone addresses')
        .session(session)
      const address = customer?.addresses.id(addressId)
      if (!address)
        fail(
          400,
          'INVALID_DELIVERY_ADDRESS',
          'Choose one of your saved delivery addresses.',
        )

      const quantities = quantitiesByProduct(cart.items)
      const products = await Product.find({
        _id: { $in: [...quantities.keys()] },
        isActive: true,
      })
        .select('name imageUrl price sizes colours stock')
        .session(session)
      const byId = new Map(products.map((product) => [product.id, product]))
      let totalPaise = 0
      const lines = cart.items.map((item) => {
        const product = byId.get(String(item.product))
        if (!product || !variantExists(product, item)) {
          fail(
            409,
            'PRODUCT_UNAVAILABLE',
            'A product, size or colour in your cart is no longer available.',
          )
        }
        const price = unitPaise(product.price)
        totalPaise += price * item.quantity
        if (!Number.isSafeInteger(totalPaise)) {
          fail(
            409,
            'INVALID_ORDER_TOTAL',
            'The cart exceeds the supported order total.',
          )
        }
        return {
          product: item.product,
          name: product.name,
          imageUrl: product.imageUrl,
          quantity: item.quantity,
          size: item.size,
          colour: item.colour,
          price: price / 100,
        }
      })
      if (checkoutToken(cart, byId) !== body.checkoutToken) {
        fail(
          409,
          'CART_CHANGED',
          'Your cart or prices changed. Review the latest cart before placing your order.',
        )
      }
      for (const [id, quantity] of [...quantities].sort(([a], [b]) =>
        a.localeCompare(b),
      )) {
        const result = await Product.updateOne(
          { _id: id, isActive: true, stock: { $gte: quantity } },
          { $inc: { stock: -quantity } },
          { session },
        )
        if (!result.matchedCount)
          fail(
            409,
            'STOCK_LIMIT',
            'There is not enough stock across the selected sizes and colours.',
          )
      }

      const order = new Order({
        user,
        products: lines,
        totalAmount: totalPaise / 100,
        status: 'Pending',
        stockReserved: true,
        deliveryAddress: [
          address.line1,
          address.line2,
          `${address.city}, ${address.state} ${address.postalCode}`,
          address.country,
        ]
          .filter(Boolean)
          .join('\n'),
        customerSnapshot: {
          name: customer.name,
          email: customer.email,
          phone: customer.phone,
        },
        checkout: {
          key: filter['checkout.key'],
          token: body.checkoutToken,
          address: addressId,
        },
      })
      await order.save({ session })
      cart.items = []
      await cart.save({ session })
      return order
    })
  } catch (error) {
    if (error.code === 11000) {
      const previous = await existing()
      if (previous) return replay(previous)
    }
    throw error
  }
}
