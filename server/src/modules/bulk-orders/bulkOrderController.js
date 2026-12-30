import BulkOrderRequest from './BulkOrderRequest.js'
import Product from '../products/Product.js'
import ApiError from '../../utils/apiError.js'
import ApiResponse from '../../utils/apiResponse.js'
import validateObjectId from '../../utils/validateObjectId.js'

const limits = {
  name: 100,
  email: 254,
  phone: 30,
  productName: 200,
  productId: 24,
  sizeRequirements: 500,
  colourRequirements: 500,
}
const allowed = [...Object.keys(limits), 'quantity']

function validationError(errors = []) {
  return new ApiError({
    statusCode: 400,
    code: 'INVALID_BULK_REQUEST',
    message: 'Check the bulk order request fields.',
    errors,
  })
}

function requestFields(body) {
  if (
    !body ||
    typeof body !== 'object' ||
    Array.isArray(body) ||
    Object.keys(body).some((key) => !allowed.includes(key))
  )
    throw validationError()

  const values = {}
  const errors = []
  const addError = (field, message) => errors.push({ field, message })
  for (const [field, max] of Object.entries(limits)) {
    const optional = field === 'productName' || field === 'productId'
    const raw = Object.hasOwn(body, field) ? body[field] : ''
    const value = typeof raw === 'string' ? raw.trim() : ''
    const multiline =
      field === 'sizeRequirements' || field === 'colourRequirements'
    if (
      typeof raw !== 'string' ||
      (!optional && !value) ||
      value.length > max ||
      [...value].some((char) => {
        const code = char.charCodeAt(0)
        return (
          code === 127 || (code < 32 && !(multiline && '\r\n\t'.includes(char)))
        )
      })
    ) {
      addError(field, `Enter ${optional ? 'up to' : '1 to'} ${max} characters.`)
    }
    values[field] = value
  }

  if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    addError('email', 'Enter a valid email address.')
  }
  const digits = values.phone.replace(/\D/g, '')
  if (
    values.phone &&
    (!/^\+?[0-9][0-9 ()-]*$/.test(values.phone) ||
      digits.length < 7 ||
      digits.length > 15)
  ) {
    addError('phone', 'Enter a phone number with 7 to 15 digits.')
  }
  if (!Number.isSafeInteger(body.quantity) || body.quantity < 1) {
    addError('quantity', 'Enter a positive whole number.')
  }
  if (Boolean(values.productName) === Boolean(values.productId)) {
    addError(
      'productName',
      'Choose a catalogue product or enter one product name.',
    )
  }
  if (values.productId && !validateObjectId(values.productId)) {
    addError('productId', 'Choose a valid catalogue product.')
  }
  if (errors.length) throw validationError(errors)
  return {
    ...values,
    email: values.email.toLowerCase(),
    quantity: body.quantity,
  }
}

export async function createBulkOrder(req, res) {
  const { productId, productName, ...fields } = requestFields(req.body)
  let productDetails = productName
  if (productId) {
    const product = await Product.findOne({ _id: productId, isActive: true })
      .select('name')
      .lean()
    if (!product)
      throw validationError([
        {
          field: 'productId',
          message: 'This catalogue product is unavailable.',
        },
      ])
    productDetails = product.name
  }

  const request = await BulkOrderRequest.create({
    ...fields,
    user: req.user.userId,
    ...(productId && { product: productId }),
    productDetails,
  })
  res.status(201).json(
    new ApiResponse(201, 'Bulk order request submitted.', {
      request: { _id: request._id, status: request.status },
    }),
  )
}

export async function listBulkOrders(req, res) {
  const requests = await BulkOrderRequest.find()
    .select(
      'name email phone productDetails quantity sizeRequirements colourRequirements status createdAt',
    )
    .sort({ createdAt: -1, _id: -1 })
    .lean()
  res.json(new ApiResponse(200, 'Bulk order requests retrieved.', { requests }))
}
