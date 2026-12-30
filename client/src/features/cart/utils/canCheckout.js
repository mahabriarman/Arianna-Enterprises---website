export default function canCheckout(cart) {
  return Boolean(
    cart?.checkoutToken &&
    cart.items.length &&
    cart.items.every((item) => item.available),
  )
}
