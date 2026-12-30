import Product from './Product.js'
import ApiError from '../../utils/apiError.js'
import ApiResponse from '../../utils/apiResponse.js'
import validateObjectId from '../../utils/validateObjectId.js'

const fields = {
  name: 'string',
  description: 'string',
  category: 'string',
  imageUrl: 'string',
  price: 'number',
  stock: 'number',
  isActive: 'boolean',
  sizes: 'array',
  colours: 'array',
}

// Check raw types before Mongoose can coerce strings, booleans or arrays.
function productData(body) {
  if (
    !body ||
    typeof body !== 'object' ||
    Array.isArray(body) ||
    !Object.keys(body).length
  ) {
    throw new ApiError({
      statusCode: 400,
      code: 'INVALID_PRODUCT',
      message: 'Provide product fields.',
    })
  }
  for (const [key, value] of Object.entries(body)) {
    const valid =
      Object.hasOwn(fields, key) &&
      (fields[key] === 'array'
        ? Array.isArray(value) &&
          value.every((item) => typeof item === 'string' && item.trim())
        : typeof value === fields[key])
    if (!valid)
      throw new ApiError({
        statusCode: 400,
        code: 'INVALID_PRODUCT',
        message: 'Unknown field or invalid product value.',
      })
  }
  return body
}

function productId(req) {
  if (!validateObjectId(req.params.id))
    throw new ApiError({
      statusCode: 400,
      code: 'INVALID_ID',
      message: 'Invalid product ID.',
    })
  return req.params.id
}

function sendProduct(res, product, message, status = 200) {
  if (!product)
    throw new ApiError({
      statusCode: 404,
      code: 'PRODUCT_NOT_FOUND',
      message: 'Product not found.',
    })
  res.status(status).json(new ApiResponse(status, message, { product }))
}

export async function createProduct(req, res) {
  const data = productData(req.body)
  if (!Object.hasOwn(data, 'stock')) {
    throw new ApiError({
      statusCode: 400,
      code: 'INVALID_PRODUCT',
      message: 'Stock is required.',
    })
  }
  const product = await Product.create(data)
  sendProduct(res, product, 'Product created.', 201)
}

function visibilityFilter(req) {
  return req.user?.role === 'admin' ? {} : { isActive: true }
}

export async function getProducts(req, res) {
  const products = await Product.find(visibilityFilter(req))
  res.json(new ApiResponse(200, 'Products retrieved.', { products }))
}

export async function getProductById(req, res) {
  sendProduct(
    res,
    await Product.findOne({ _id: productId(req), ...visibilityFilter(req) }),
    'Product retrieved.',
  )
}

export async function updateProduct(req, res) {
  const filter = { _id: productId(req) }
  const data = productData(req.body)
  if (Object.hasOwn(data, 'stock')) {
    const expected = req.get('X-Expected-Stock')
    if (
      !/^\d+$/.test(expected ?? '') ||
      !Number.isSafeInteger(Number(expected))
    ) {
      throw new ApiError({
        statusCode: 400,
        code: 'EXPECTED_STOCK_REQUIRED',
        message: 'Supply the stock quantity from the product you reviewed.',
      })
    }
    filter.stock = Number(expected)
  }
  const product = await Product.findOneAndUpdate(
    filter,
    { $set: data },
    { runValidators: true, returnDocument: 'after' },
  )
  if (
    !product &&
    filter.stock !== undefined &&
    (await Product.exists({ _id: filter._id }))
  ) {
    throw new ApiError({
      statusCode: 409,
      code: 'STOCK_CHANGED',
      message:
        'Stock changed. Reload the product and review its quantity before saving.',
    })
  }
  sendProduct(res, product, 'Product updated.')
}

export async function deleteProduct(req, res) {
  sendProduct(
    res,
    await Product.findByIdAndDelete(productId(req)),
    'Product deleted.',
  )
}
