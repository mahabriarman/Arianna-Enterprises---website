import Cart from './Cart.js'
import Product from '../products/Product.js'
import ApiError from '../../utils/apiError.js'
import ApiResponse from '../../utils/apiResponse.js'
import validateObjectId from '../../utils/validateObjectId.js'

function fail(message, statusCode = 400, code = 'INVALID_CART_ITEM') {
  throw new ApiError({ message, statusCode, code })
}

function checkId(id) {
  if (typeof id !== 'string' || !validateObjectId(id))
    fail('Invalid identifier.')
}

function checkBody(body, allowed) {
  if (
    !body ||
    typeof body !== 'object' ||
    Array.isArray(body) ||
    Object.keys(body).some((key) => !allowed.includes(key))
  )
    fail('Invalid cart fields.')
  if (!Number.isSafeInteger(body.quantity) || body.quantity < 1)
    fail('Quantity must be a positive whole number.')
}

async function loadProducts(cart, extraId) {
  const ids = cart.items.map((item) => item.product)
  if (extraId) ids.push(extraId)
  if (!ids.length) return new Map()
  const products = await Product.find({ _id: { $in: ids }, isActive: true })
  return new Map(products.map((p) => [p.id, p]))
}

function variantExists(product, item) {
  return (
    product.sizes.includes(item.size) && product.colours.includes(item.colour)
  )
}

function quantityFor(cart, id) {
  return cart.items.reduce(
    (sum, item) => (item.product.equals(id) ? sum + item.quantity : sum),
    0,
  )
}

function checkStock(product, quantity) {
  if (quantity > product.stock)
    fail(
      'Insufficient stock across the selected sizes and colours.',
      409,
      'STOCK_LIMIT',
    )
}

function respond(res, cart, products, message) {
  let totalQuantity = 0
  let subtotalPaise = 0
  const quantities = new Map()
  for (const item of cart.items) {
    const id = String(item.product)
    quantities.set(id, (quantities.get(id) ?? 0) + item.quantity)
  }
  const items = cart.items.map((item) => {
    const product = products.get(String(item.product))
    const valid = product && variantExists(product, item)
    const combined = quantities.get(String(item.product))
    const available = Boolean(valid && combined <= product.stock)
    const paise = available
      ? Math.round(product.price * 100) * item.quantity
      : 0
    subtotalPaise += paise
    totalQuantity += item.quantity
    return {
      _id: item.id,
      productId: item.product,
      size: item.size,
      colour: item.colour,
      quantity: item.quantity,
      name: product?.name ?? 'Unavailable product',
      imageUrl: product?.imageUrl ?? null,
      price: product?.price ?? null,
      available,
      canIncrease: available && combined < product.stock,
      canDecrease: Boolean(
        valid && combined - 1 <= product.stock && item.quantity > 1,
      ),
      subtotal: paise / 100,
    }
  })
  res.json(
    new ApiResponse(200, message, {
      cart: { items, totalQuantity, subtotal: subtotalPaise / 100 },
    }),
  )
}

export async function getCart(req, res) {
  const cart = (await Cart.findOne({ user: req.user.userId })) ?? { items: [] }
  respond(res, cart, await loadProducts(cart), 'Cart retrieved.')
}

// Re-read and reapply the change if another request created or saved this cart first.
async function changeCart(req, res, message, change, extraId) {
  const user = req.user.userId
  for (let attempt = 0; attempt < 5; attempt++) {
    const cart = (await Cart.findOne({ user })) ?? new Cart({ user })
    const products = await loadProducts(cart, extraId)
    change(cart, products)
    try {
      await cart.save()
      return respond(res, cart, products, message)
    } catch (error) {
      if (error.name !== 'VersionError' && error.code !== 11000) throw error
    }
  }
  fail('Your cart changed. Refresh and try again.', 409, 'CART_CONFLICT')
}

export async function addItem(req, res) {
  checkBody(req.body, ['productId', 'size', 'colour', 'quantity'])
  const { productId, size, colour, quantity } = req.body
  checkId(productId)
  return changeCart(
    req,
    res,
    'Item added.',
    (cart, products) => {
      const product = products.get(productId.toLowerCase())
      if (!product) fail('Product unavailable.', 404, 'PRODUCT_NOT_FOUND')
      if (!variantExists(product, req.body))
        fail('Choose a valid size and colour.')
      checkStock(product, quantityFor(cart, product.id) + quantity)
      const match = cart.items.find(
        (item) =>
          item.product.equals(product.id) &&
          item.size === size &&
          item.colour === colour,
      )
      if (match) match.quantity += quantity
      else cart.items.push({ product: product.id, size, colour, quantity })
    },
    productId,
  )
}

function findItem(cart, id) {
  const item = cart.items.id(id)
  if (!item) fail('Cart item not found.', 404, 'ITEM_NOT_FOUND')
  return item
}

export async function updateItem(req, res) {
  checkId(req.params.itemId)
  checkBody(req.body, ['quantity'])
  const { quantity } = req.body
  return changeCart(req, res, 'Quantity updated.', (cart, products) => {
    const item = findItem(cart, req.params.itemId)
    const product = products.get(String(item.product))
    if (!product || !variantExists(product, item))
      fail('This item is no longer available.', 409, 'UNAVAILABLE')
    checkStock(
      product,
      quantityFor(cart, item.product) - item.quantity + quantity,
    )
    item.quantity = quantity
  })
}

export async function removeItem(req, res) {
  checkId(req.params.itemId)
  return changeCart(req, res, 'Item removed.', (cart) =>
    findItem(cart, req.params.itemId).deleteOne(),
  )
}

export async function clearCart(req, res) {
  return changeCart(req, res, 'Cart cleared.', (cart) => {
    cart.items = []
  })
}
