import User from '../models/User.js'
import ApiError from '../utils/apiError.js'
import asyncHandler from '../utils/asyncHandler.js'
import validateObjectId from '../utils/validateObjectId.js'

const addressFields = [
  'label',
  'line1',
  'line2',
  'city',
  'state',
  'postalCode',
  'country',
]
const requiredAddressFields = [
  'line1',
  'city',
  'state',
  'postalCode',
  'country',
]
const limits = {
  label: 50,
  line1: 200,
  line2: 200,
  city: 100,
  state: 100,
  postalCode: 20,
  country: 100,
}

const badRequest = (message) =>
  new ApiError({ message, statusCode: 400, code: 'VALIDATION_ERROR' })
const notFound = (message) =>
  new ApiError({ message, statusCode: 404, code: 'NOT_FOUND' })

const getUser = async (userId) => {
  const user = await User.findById(userId)
  if (!user) throw notFound('User not found')
  return user
}

const safeProfile = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone || '',
  role: user.role,
})

const validatePhone = (phone) => {
  if (typeof phone !== 'string') throw badRequest('Enter a valid phone number')

  const trimmed = phone.trim()
  if (!trimmed) return ''
  if (trimmed.length > 30) {
    throw badRequest('Enter a valid phone number')
  }

  // Accept 10-digit Indian mobile numbers, optionally prefixed with +91.
  const normalized = trimmed.replace(/[\s()-]/g, '')
  const mobileNumber = normalized.startsWith('+91')
    ? normalized.slice(3)
    : normalized

  if (!/^[6-9]\d{9}$/.test(mobileNumber)) {
    throw badRequest('Phone number must contain exactly 10 digits')
  }

  return trimmed
}

const validateAddress = (body, existing) => {
  if (!body || typeof body !== 'object' || Array.isArray(body))
    throw badRequest('Address details are required')
  const allowed = [...addressFields, 'isDefault']
  const unknown = Object.keys(body).find((key) => !allowed.includes(key))
  if (unknown) throw badRequest(`Unknown address field: ${unknown}`)
  if (!Object.keys(body).length)
    throw badRequest('Provide address details to update')

  const values = {}
  for (const field of addressFields) {
    if (body[field] === undefined) continue
    if (typeof body[field] !== 'string')
      throw badRequest(`${field} must be text`)
    const value = body[field].trim()
    if (requiredAddressFields.includes(field) && !value)
      throw badRequest(`${field} is required`)
    if (value.length > limits[field]) throw badRequest(`${field} is too long`)
    values[field] = value
  }
  for (const field of requiredAddressFields) {
    if (values[field] === undefined && !existing?.[field])
      throw badRequest(`${field} is required`)
  }
  if (body.isDefault !== undefined) {
    if (typeof body.isDefault !== 'boolean')
      throw badRequest('isDefault must be true or false')
    values.isDefault = body.isDefault
  }
  return values
}

export const getProfile = asyncHandler(async (req, res) => {
  const user = await getUser(req.user.userId)
  res.json({ success: true, data: { user: safeProfile(user) } })
})

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, ...other } = req.body || {}
  if (
    Object.keys(other).length ||
    (name === undefined && phone === undefined)
  ) {
    throw badRequest('Provide only a name or phone number to update')
  }
  const user = await getUser(req.user.userId)
  if (name !== undefined) {
    if (typeof name !== 'string' || !name.trim() || name.trim().length > 100)
      throw badRequest('Name must be 1 to 100 characters')
    user.name = name.trim()
  }
  if (phone !== undefined) user.phone = validatePhone(phone)
  await user.save()
  res.json({ success: true, data: { user: safeProfile(user) } })
})

export const getAddresses = asyncHandler(async (req, res) => {
  const user = await getUser(req.user.userId)
  res.json({ success: true, data: { addresses: user.addresses } })
})

export const addAddress = asyncHandler(async (req, res) => {
  const values = validateAddress(req.body)
  const user = await getUser(req.user.userId)
  if (values.isDefault || user.addresses.length === 0) {
    user.addresses.forEach((address) => {
      address.isDefault = false
    })
    values.isDefault = true
  }
  user.addresses.push(values)
  await user.save()
  res
    .status(201)
    .json({ success: true, data: { address: user.addresses.at(-1) } })
})

export const updateAddress = asyncHandler(async (req, res) => {
  if (!validateObjectId(req.params.id)) throw badRequest('Invalid address ID')
  const user = await getUser(req.user.userId)
  const address = user.addresses.id(req.params.id)
  if (!address) throw notFound('Address not found')
  const values = validateAddress(req.body, address)
  if (values.isDefault === false && address.isDefault)
    throw badRequest('Choose another default address first')
  if (values.isDefault)
    user.addresses.forEach((item) => {
      item.isDefault = false
    })
  address.set(values)
  await user.save()
  res.json({ success: true, data: { address } })
})

export const deleteAddress = asyncHandler(async (req, res) => {
  if (!validateObjectId(req.params.id)) throw badRequest('Invalid address ID')
  const user = await getUser(req.user.userId)
  const address = user.addresses.id(req.params.id)
  if (!address) throw notFound('Address not found')
  const wasDefault = address.isDefault
  user.addresses.pull(address._id)
  if (wasDefault && user.addresses.length) user.addresses[0].isDefault = true
  await user.save()
  res.json({ success: true, data: { addresses: user.addresses } })
})
