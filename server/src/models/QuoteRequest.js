import mongoose from 'mongoose';

export const QUOTE_STATUSES = ['new', 'contacted', 'quoted', 'won', 'lost'];
export const INCOTERMS = ['FOB', 'CIF', 'CFR', 'EXW', 'DAP'];

const quoteRequestSchema = new mongoose.Schema(
  {
    referenceCode: { type: String, unique: true },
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

quoteRequestSchema.pre('save', function assignRef(next) {
  if (!this.referenceCode) {
    const rand = Math.floor(1000 + Math.random() * 9000);
    this.referenceCode = `RFQ-${new Date().getFullYear()}-${rand}`;
  }
  next();
});

export const QuoteRequest = mongoose.model('QuoteRequest', quoteRequestSchema);
