import mongoose from 'mongoose'

const cartItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Product is required'],
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [1, 'Quantity must be at least 1'],
      validate: [Number.isSafeInteger, 'Quantity must be a safe integer'],
      default: 1,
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
  },
  { _id: true },
)

const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
      unique: true,
    },
    items: {
      type: [cartItemSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    optimisticConcurrency: true,
  },
)

const Cart = mongoose.model('Cart', cartSchema)

export default Cart
