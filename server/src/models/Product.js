import mongoose from 'mongoose';

const localizedSchema = new mongoose.Schema(
  {
    name: { type: String, default: '' },
    shortDescription: { type: String, default: '' },
    origin: { type: String, default: '' },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    category: {
      type: String,
      enum: ['fruits', 'vegetables', 'coffee_pulses', 'herbs_spices'],
      required: true,
    },
    shortDescription: { type: String, required: true },
    origin: { type: String, required: true },
    grade: { type: String, default: 'Export Grade A' },
    packaging: { type: String, required: true },
    minOrder: { type: String, required: true },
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
