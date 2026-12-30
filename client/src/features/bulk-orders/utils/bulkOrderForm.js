export const bulkTextLimits = {
  name: 100,
  email: 254,
  phone: 30,
  productName: 200,
  sizeRequirements: 500,
  colourRequirements: 500,
}

export function bulkOrderValues(fields) {
  const values = Object.fromEntries(
    Object.entries(fields).map(([field, value]) => [field, value.trim()]),
  )
  const errors = {}
  for (const [field, max] of Object.entries(bulkTextLimits)) {
    if (field === 'productName' && values.productId) continue
    if (!values[field]) errors[field] = 'This field is required.'
    else if (values[field].length > max)
      errors[field] = `Use no more than ${max} characters.`
  }
  if (!errors.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    errors.email = 'Enter a valid email address.'
  }
  const digits = values.phone.replace(/\D/g, '')
  if (
    !errors.phone &&
    (!/^\+?[0-9][0-9 ()-]*$/.test(values.phone) ||
      digits.length < 7 ||
      digits.length > 15)
  ) {
    errors.phone = 'Enter a phone number with 7 to 15 digits.'
  }
  const quantity = Number(values.quantity)
  if (
    !/^\d+$/.test(values.quantity) ||
    !Number.isSafeInteger(quantity) ||
    quantity < 1
  ) {
    errors.quantity = 'Enter a positive whole number.'
  }
  const { productId, productName, ...contactAndRequirements } = values
  return {
    errors,
    payload: {
      ...contactAndRequirements,
      quantity,
      ...(productId ? { productId } : { productName }),
    },
  }
}
