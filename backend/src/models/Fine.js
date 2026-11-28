import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  loan: { type: mongoose.Schema.Types.ObjectId, ref: 'Loan', required: true, unique: true },
  member: { type: mongoose.Schema.Types.ObjectId, ref: 'Member', required: true },
  amount: { type: Number, min: 0, required: true },
  paidAmount: { type: Number, min: 0, default: 0 },
  reason: { type: String, default: 'Overdue return' },
  status: { type: String, enum: ['unpaid', 'partial', 'paid'], default: 'unpaid' }
}, { timestamps: true });
export default mongoose.model('Fine', schema);
