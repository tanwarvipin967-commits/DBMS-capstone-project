import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  memberCode: { type: String, required: true, unique: true, uppercase: true },
  department: { type: String, default: '' },
  course: { type: String, default: '' },
  yearOfStudy: { type: Number, min: 1, max: 8 },
  phone: { type: String, default: '' },
  address: { type: String, default: '' },
  membershipStatus: { type: String, enum: ['active', 'suspended', 'expired'], default: 'active' },
  joinedAt: { type: Date, default: Date.now }
}, { timestamps: true });
export default mongoose.model('Member', schema);
