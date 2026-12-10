import mongoose from 'mongoose';
import { nextSequence } from './Counter.js';

export const QUOTE_STATUSES = ['new', 'contacted', 'quoted', 'won', 'lost'];
export const INCOTERMS = ['FOB', 'CIF', 'CFR', 'EXW', 'DAP'];

const quoteRequestSchema = new mongoose.Schema(
  {
    referenceCode: { type: String, unique: true, required: true },
    buyerName: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, default: '', trim: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    productName: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 1 },
    unit: { type: String, enum: ['MT', 'kg', 'containers'], default: 'MT' },
    destination: { type: String, required: true, trim: true },
    incoterm: { type: String, enum: INCOTERMS, default: 'FOB' },
    targetDate: { type: Date },
    notes: { type: String, default: '' },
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
