import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import Book from '../models/Book.js';
import Member from '../models/Member.js';
import Loan from '../models/Loan.js';
import Fine from '../models/Fine.js';
import AuditLog from '../models/AuditLog.js';
const router = Router();
router.use(protect);
router.get('/', async (_req, res) => {
  const [books, copies, members, activeLoans, overdueLoans, unpaidFines, recentLoans, recentLogs] = await Promise.all([
    Book.countDocuments(), Book.aggregate([{ $group: { _id: null, n: { $sum: '$totalCopies' } } }]),
    Member.countDocuments(), Loan.countDocuments({ status: 'issued' }),
    Loan.countDocuments({ status: 'issued', dueDate: { $lt: new Date() } }),
    Fine.aggregate([{ $match: { status: { $ne: 'paid' } } }, { $group: { _id: null, n: { $sum: { $subtract: ['$amount', '$paidAmount'] } } } }]),
    Loan.find().populate('book', 'title').populate({ path: 'member', populate: { path: 'user', select: 'name' } }).sort({ createdAt: -1 }).limit(6),
    AuditLog.find().populate('actor', 'name').sort({ createdAt: -1 }).limit(6)
  ]);
  res.json({
    totalTitles: books, totalCopies: copies[0]?.n || 0, members, activeLoans, overdueLoans,
    outstandingFines: unpaidFines[0]?.n || 0, recentLoans, recentLogs
  });
});
export default router;
