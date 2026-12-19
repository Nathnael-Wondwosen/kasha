import mongoose from 'mongoose';
import { nextSequence } from './Counter.js';

export const QUOTE_STATUSES = ['new', 'contacted', 'quoted', 'won', 'lost'];
export const ORGANIZATION_TYPES = ['Government', 'Private Company', 'Wholesale', 'NGO', 'Other'];
export const ORDER_CATEGORIES = ['Agricultural Products', 'Industrial Plant'];
export const INCOTERMS = ['FOB', 'CIF', 'CFR', 'EXW', 'DAP'];

const quoteRequestSchema = new mongoose.Schema(
  {
    referenceCode: { type: String, unique: true, required: true },
    buyerName: { type: String, required: true, trim: true, maxlength: 120 },
    company: { type: String, required: true, trim: true, maxlength: 160 },
    organizationType: { type: String, enum: ORGANIZATION_TYPES },
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 160 },
    phone: { type: String, default: '', trim: true, maxlength: 40 },
    category: { type: String, enum: ORDER_CATEGORIES },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    // Free text: the product(s) with quantity and unit.
    productName: { type: String, required: true, trim: true, maxlength: 2000 },
    // Delivery location and preferred timeline.
    destination: { type: String, default: '', trim: true, maxlength: 500 },
    notes: { type: String, default: '', maxlength: 4000 },
    // Only present on requests made through the earlier export quote form.
    quantity: { type: Number },
    unit: { type: String },
    incoterm: { type: String, enum: INCOTERMS },
    targetDate: { type: Date },
    status: { type: String, enum: QUOTE_STATUSES, default: 'new' },
    internalNotes: { type: String, default: '' },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

// Codes look like RFQ-2026-00042: a per-year sequence from an atomic counter,
// so two requests can never be given the same code. The 5-digit padding also
// keeps them distinct from older codes, which used 4 random digits.
export function formatReferenceCode(year, seq) {
  return `RFQ-${year}-${String(seq).padStart(5, '0')}`;
}

// pre('validate') so the code exists before the `required` check runs.
quoteRequestSchema.pre('validate', async function assignReferenceCode() {
  if (this.referenceCode) return;
  const year = new Date().getUTCFullYear();
  const seq = await nextSequence(`rfq-${year}`);
  this.referenceCode = formatReferenceCode(year, seq);
});

export const QuoteRequest = mongoose.model('QuoteRequest', quoteRequestSchema);
