import mongoose from 'mongoose'

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Product category is required'],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Product price is required'],
      min: [0, 'Price cannot be negative'],
      validate: [Number.isFinite, 'Price must be finite'],
    },
    sizes: {
      type: [{ type: String, trim: true, required: true }],
      castNonArrays: false,
      required: true,
      validate: {
        validator: (sizes) => sizes.length > 0,
        message: 'At least one size is required',
      },
    },
    colours: {
      type: [{ type: String, trim: true, required: true }],
      castNonArrays: false,
      required: true,
      validate: {
        validator: (colours) => colours.length > 0,
        message: 'At least one colour is required',
      },
    },
    stock: {
      type: Number,
      required: [true, 'Stock is required'],
      min: [0, 'Stock cannot be negative'],
      validate: [Number.isSafeInteger, 'Stock must be a whole number'],
      default: 0,
    },
    imageUrl: {
      type: String,
      required: [true, 'Product image URL is required'],
      validate: {
        validator: (value) =>
          /^https?:\/\//i.test(value) && URL.canParse(value),
        message: 'Enter a valid HTTP or HTTPS image URL',
      },
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
)

const Product = mongoose.model('Product', productSchema)

export default Product
