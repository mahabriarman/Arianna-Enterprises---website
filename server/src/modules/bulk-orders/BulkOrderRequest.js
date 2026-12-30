import mongoose from 'mongoose'

const bulkOrderRequestSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    name: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    companyName: {
      type: String,
      trim: true,
    },
    productDetails: {
      type: String,
      required: [true, 'Product details are required'],
      trim: true,
    },
    sizeRequirements: { type: String, trim: true, maxlength: 500 },
    colourRequirements: { type: String, trim: true, maxlength: 500 },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [1, 'Quantity must be at least 1'],
    },
    status: {
      type: String,
      enum: ['Pending', 'Reviewed', 'Approved', 'Rejected'],
      default: 'Pending',
    },
  },
  {
    timestamps: true,
  },
)

const BulkOrderRequest = mongoose.model(
  'BulkOrderRequest',
  bulkOrderRequestSchema,
)

export default BulkOrderRequest
