import mongoose from 'mongoose';

const localizedSchema = new mongoose.Schema(
  {
    name: { type: String, default: '' },
    shortDescription: { type: String, default: '' },
    origin: { type: String, default: '' },
  },
  { _id: false }
);

export const PRODUCT_CATEGORIES = ['fruits', 'vegetables', 'coffee_pulses', 'herbs_spices', 'industrial'];
export const AVAILABILITY = ['available', 'on_request', 'out_of_stock'];

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    category: {
      type: String,
      enum: PRODUCT_CATEGORIES,
      required: true,
    },
    shortDescription: { type: String, default: '' },
    // Agricultural items: origin and packaging. Industrial items: type and specification / capacity.
    origin: { type: String, default: '' },
    packaging: { type: String, default: '' },
    productType: { type: String, default: '' },
    specification: { type: String, default: '' },
    availability: { type: String, enum: AVAILABILITY, default: 'available' },
    grade: { type: String, default: '' },
    minOrder: { type: String, default: '' },
    hsCode: { type: String, default: '' },
    shelfLife: { type: String, default: '' },
    storageTemp: { type: String, default: '' },
    seasonMonths: {
      type: [Number],
      default: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
      validate: {
        validator: (arr) => arr.every((m) => m >= 1 && m <= 12),
        message: 'seasonMonths must contain integers between 1 and 12',
      },
    },
    specs: {
      type: [{ label: String, value: String }],
      default: [],
    },
    imageUrl: { type: String, default: '' },
    specSheetUrl: { type: String, default: '' },
    featured: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
    am: { type: localizedSchema, default: () => ({}) },
  },
  { timestamps: true }
);

export const Product = mongoose.model('Product', productSchema);
