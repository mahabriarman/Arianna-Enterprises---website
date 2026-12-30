import { createHash } from 'node:crypto'

export function variantExists(product, item) {
  return (
    product.sizes.includes(item.size) && product.colours.includes(item.colour)
  )
}

export function unitPaise(price) {
  const [coefficient, exponent = '0'] = String(price).split('e')
  return Math.round(Number(`${coefficient}e${Number(exponent) + 2}`))
}

export function quantitiesByProduct(items) {
  const quantities = new Map()
  for (const item of items) {
    const id = String(item.product)
    quantities.set(id, (quantities.get(id) ?? 0) + item.quantity)
  }
  return quantities
}

export function checkoutToken(cart, products) {
  const lines = cart.items.map((item) => {
    const product = products.get(String(item.product))
    return [
      item._id,
      item.product,
      item.quantity,
      item.size,
      item.colour,
      product ? unitPaise(product.price) : null,
    ]
  })
  // This is a review precondition. The server still verifies stock, ownership and prices.
  return createHash('sha256')
    .update(JSON.stringify([cart._id, cart.__v, lines]))
    .digest('hex')
}
