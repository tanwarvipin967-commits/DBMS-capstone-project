import { Router } from 'express';
import Book from '../models/Book.js';
import Category from '../models/Category.js';
import AuditLog from '../models/AuditLog.js';
import { protect, allowRoles } from '../middleware/auth.js';
const router = Router();
router.use(protect);

router.get('/categories', async (_req, res) => res.json(await Category.find().sort({ name: 1 })));
router.get('/', async (req, res) => {
  const q = String(req.query.q || '').trim();
  const filter = q ? { $or: [{ title: { $regex: q, $options: 'i' } }, { isbn: { $regex: q, $options: 'i' } }, { authors: { $regex: q, $options: 'i' } }] } : {};
  const books = await Book.find(filter).populate('category', 'name').sort({ createdAt: -1 });
  res.json(books);
});
router.post('/', allowRoles('admin', 'librarian'), async (req, res) => {
  const payload = { ...req.body, availableCopies: req.body.totalCopies };
  const book = await Book.create(payload);
  await AuditLog.create({ actor: req.user._id, action: 'CREATE', entity: 'Book', entityId: book._id, details: book.title });
  res.status(201).json(await book.populate('category', 'name'));
});
router.put('/:id', allowRoles('admin', 'librarian'), async (req, res) => {
  const book = await Book.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate('category', 'name');
  if (!book) return res.status(404).json({ message: 'Book not found.' });
  await AuditLog.create({ actor: req.user._id, action: 'UPDATE', entity: 'Book', entityId: book._id, details: book.title });
  res.json(book);
});
router.delete('/:id', allowRoles('admin'), async (req, res) => {
  const book = await Book.findById(req.params.id);
  if (!book) return res.status(404).json({ message: 'Book not found.' });
  if (book.availableCopies !== book.totalCopies) return res.status(400).json({ message: 'Cannot delete a book while copies are issued.' });
  await book.deleteOne();
  res.json({ message: 'Book deleted.' });
});
export default router;
