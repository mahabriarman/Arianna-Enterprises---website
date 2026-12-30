import mongoose from 'mongoose'

const orderProductSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Product is required'],
    },
    name: String,
    imageUrl: String,
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [1, 'Quantity must be at least 1'],
    },
    size: {
      type: String,
      required: [true, 'Product size is required'],
      trim: true,
    },
    colour: {
      type: String,
      required: [true, 'Product colour is required'],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Product price is required'],
      min: [0, 'Price cannot be negative'],
    },
  },
  { _id: false },
)

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
    },
    products: {
      type: [orderProductSchema],
      required: true,
      validate: {
        validator: (products) => products.length > 0,
        message: 'Order must contain at least one product',
      },
    },
    totalAmount: {
      type: Number,
      required: [true, 'Total amount is required'],
      min: [0, 'Total amount cannot be negative'],
    },
    deliveryAddress: {
      type: String,
      required: [true, 'Delivery address is required'],
      trim: true,
    },
    customerSnapshot: {
      type: new mongoose.Schema(
        { name: String, email: String, phone: String },
        { _id: false },
      ),
    },
    checkout: {
      type: new mongoose.Schema(
        { key: String, token: String, address: mongoose.Schema.Types.ObjectId },
        { _id: false },
      ),
      select: false,
    },
    stockReserved: { type: Boolean, select: false },
    status: {
      type: String,
      enum: [
        'Pending',
        'Confirmed',
        'Processing',
        'Shipped',
        'Delivered',
        'Cancelled',
      ],
      default: 'Pending',
    },
  },
  {
    timestamps: true,
  },
)

orderSchema.index(
  { user: 1, 'checkout.key': 1 },
  {
    unique: true,
    partialFilterExpression: { 'checkout.key': { $exists: true } },
  },
)

const Order = mongoose.model('Order', orderSchema)

export default Order
