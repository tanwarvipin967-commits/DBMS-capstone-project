import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, index: true },
  isbn: { type: String, required: true, unique: true, trim: true },
  authors: [{ type: String, trim: true }],
  publisher: { type: String, default: '' },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  publishedYear: { type: Number },
  shelfLocation: { type: String, default: 'Unassigned' },
  totalCopies: { type: Number, required: true, min: 1, default: 1 },
  availableCopies: { type: Number, min: 0, default: 1 },
  description: { type: String, default: '' }
}, { timestamps: true });
schema.index({ title: 'text', isbn: 'text', authors: 'text' });
export default mongoose.model('Book', schema);
