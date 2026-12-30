export function orderSummary(order) {
  return {
    _id: order._id,
    createdAt: order.createdAt,
    status: order.status,
    totalAmount: order.totalAmount,
  }
}

export function orderDetails(order) {
  return {
    ...orderSummary(order),
    deliveryAddress: order.deliveryAddress,
    products: order.products.map(
      ({ product, name, imageUrl, quantity, size, colour, price }) => ({
        name: name ?? product?.name ?? null,
        imageUrl: imageUrl ?? product?.imageUrl ?? null,
        quantity,
        size,
        colour,
        price,
      }),
    ),
  }
}
