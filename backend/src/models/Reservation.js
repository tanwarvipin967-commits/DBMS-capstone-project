import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  member: { type: mongoose.Schema.Types.ObjectId, ref: 'Member', required: true },
  reservationDate: { type: Date, default: Date.now },
  status: { type: String, enum: ['waiting', 'fulfilled', 'cancelled'], default: 'waiting' },
  queueNumber: { type: Number, default: 1 }
}, { timestamps: true });
export default mongoose.model('Reservation', schema);
