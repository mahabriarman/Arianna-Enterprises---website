import mongoose from 'mongoose'

const addressSchema = new mongoose.Schema({
  label: { type: String, trim: true, maxlength: 50 },
  line1: {
    type: String,
    required: [true, 'Street address is required'],
    trim: true,
    maxlength: 200,
  },
  line2: { type: String, trim: true, maxlength: 200 },
  city: {
    type: String,
    required: [true, 'City is required'],
    trim: true,
    maxlength: 100,
  },
  state: {
    type: String,
    required: [true, 'State is required'],
    trim: true,
    maxlength: 100,
  },
  postalCode: {
    type: String,
    required: [true, 'Postal code is required'],
    trim: true,
    maxlength: 20,
  },
  country: {
    type: String,
    required: [true, 'Country is required'],
    trim: true,
    maxlength: 100,
  },
  isDefault: { type: Boolean, default: false },
})

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false,
    },
    phone: {
      type: String,
      trim: true,
    },
    addresses: {
      type: [addressSchema],
      default: [],
      validate: {
        validator: (addresses) =>
          addresses.length === 0 ||
          addresses.filter((address) => address.isDefault).length === 1,
        message: 'Exactly one delivery address must be the default',
      },
    },
    role: {
      type: String,
      enum: ['customer', 'admin'],
      default: 'customer',
    },
    tokenVersion: {
      type: Number,
      default: 0,
      select: false,
    },
  },
  {
    timestamps: true,
    optimisticConcurrency: true,
  },
)

const User = mongoose.model('User', userSchema)

export default User
