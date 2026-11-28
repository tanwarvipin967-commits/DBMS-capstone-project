import { Router } from 'express';
import Book from '../models/Book.js';
import Member from '../models/Member.js';
import Loan from '../models/Loan.js';
import Fine from '../models/Fine.js';
import Reservation from '../models/Reservation.js';
import AuditLog from '../models/AuditLog.js';
import { protect, allowRoles } from '../middleware/auth.js';
const router = Router();
router.use(protect);

router.get('/loans', async (_req, res) => {
  const loans = await Loan.find().populate('book', 'title isbn').populate({ path: 'member', populate: { path: 'user', select: 'name email' } }).sort({ createdAt: -1 }).limit(200);
  res.json(loans);
});
// Student can see only their own borrowing history
router.get('/my-loans', allowRoles('student'), async (req, res) => {
  const member = await Member.findOne({ user: req.user._id });

  if (!member) {
    return res.status(404).json({
      message: 'Your library membership is not set up yet.'
    });
  }

  const loans = await Loan.find({ member: member._id })
    .populate('book', 'title isbn authors')
    .sort({ createdAt: -1 });

  res.json(loans);
});
router.post('/issue', allowRoles('admin', 'librarian'), async (req, res) => {
  const { bookId, memberId } = req.body;
  const book = await Book.findById(bookId);
  const member = await Member.findById(memberId);
  if (!book || !member) return res.status(404).json({ message: 'Book or member not found.' });
  if (member.membershipStatus !== 'active') return res.status(400).json({ message: 'Member is not active.' });
  if (book.availableCopies < 1) return res.status(400).json({ message: 'No copies available. Add a reservation instead.' });
  const activeCount = await Loan.countDocuments({ member: memberId, status: 'issued' });
  if (activeCount >= 5) return res.status(400).json({ message: 'Member borrowing limit (5) reached.' });
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + 14);
  // Atomic conditional update prevents two users issuing the final copy simultaneously.
  // This approach also works with a standalone local MongoDB server (no replica set required).
  const updatedBook = await Book.findOneAndUpdate(
    { _id: bookId, availableCopies: { $gt: 0 } },
    { $inc: { availableCopies: -1 } },
    { new: true }
  );
  if (!updatedBook) return res.status(400).json({ message: 'No copies available.' });
  let loan;
  try {
    loan = await Loan.create({ book: bookId, member: memberId, issuedBy: req.user._id, dueDate });
  } catch (err) {
    await Book.findByIdAndUpdate(bookId, { $inc: { availableCopies: 1 } });
    throw err;
  }
  await AuditLog.create({ actor: req.user._id, action: 'ISSUE', entity: 'Loan', entityId: loan._id, details: book.title });
  res.status(201).json(loan);
});
router.post('/return/:loanId', allowRoles('admin', 'librarian'), async (req, res) => {
  const loan = await Loan.findById(req.params.loanId);
  if (!loan) return res.status(404).json({ message: 'Loan not found.' });
  if (loan.status === 'returned') return res.status(400).json({ message: 'This loan is already returned.' });
  const returnedAt = new Date();
  const lateDays = Math.max(0, Math.ceil((returnedAt - loan.dueDate) / 86400000));
  const fineAmount = lateDays * 5;
  loan.status = 'returned'; loan.returnDate = returnedAt; loan.returnedTo = req.user._id; loan.fineAmount = fineAmount;
  await loan.save();
  await Book.findByIdAndUpdate(loan.book, { $inc: { availableCopies: 1 } });
  if (fineAmount > 0) await Fine.findOneAndUpdate({ loan: loan._id }, { loan: loan._id, member: loan.member, amount: fineAmount, paidAmount: 0, status: 'unpaid' }, { upsert: true, new: true, setDefaultsOnInsert: true });
  await AuditLog.create({ actor: req.user._id, action: 'RETURN', entity: 'Loan', entityId: loan._id, details: `Late days: ${lateDays}; fine: ${fineAmount}` });
  res.json({ loan, lateDays, fineAmount, fineRatePerDay: 5 });
});
router.get('/reservations', async (_req, res) => {
  res.json(await Reservation.find().populate('book', 'title').populate({ path: 'member', populate: { path: 'user', select: 'name' } }).sort({ createdAt: -1 }));
});
router.post('/reservations', async (req, res) => {
  const { bookId, memberId } = req.body;
  const book = await Book.findById(bookId); const member = await Member.findById(memberId);
  if (!book || !member) return res.status(404).json({ message: 'Book or member not found.' });
  const existing = await Reservation.findOne({ book: bookId, member: memberId, status: 'waiting' });
  if (existing) return res.status(409).json({ message: 'This member already has a waiting reservation for this book.' });
  const queueNumber = (await Reservation.countDocuments({ book: bookId, status: 'waiting' })) + 1;
  res.status(201).json(await Reservation.create({ book: bookId, member: memberId, queueNumber }));
});
router.get('/fines', async (_req, res) => res.json(await Fine.find().populate({ path: 'member', populate: { path: 'user', select: 'name' } }).populate('loan').sort({ createdAt: -1 })));
router.patch('/fines/:id/pay', allowRoles('admin', 'librarian'), async (req, res) => {
  const fine = await Fine.findById(req.params.id);
  if (!fine) return res.status(404).json({ message: 'Fine not found.' });
  fine.paidAmount = fine.amount;
  fine.status = 'paid';
  await fine.save();
  res.json(fine);
});
export default router;
