import { Router } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Member from '../models/Member.js';
import { protect, allowRoles } from '../middleware/auth.js';
const router = Router();
router.use(protect);
router.get('/', async (_req, res) => {
  const members = await Member.find().populate('user', 'name email active').sort({ createdAt: -1 });
  res.json(members);
});
router.post('/', allowRoles('admin', 'librarian'), async (req, res) => {
  const { name, email, password, memberCode, department, course, yearOfStudy, phone } = req.body;
  if (!name || !email || !password || !memberCode) return res.status(400).json({ message: 'Name, email, password and member code are required.' });
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 10), role: 'student' });
  try {
    const member = await Member.create({ user: user._id, memberCode, department, course, yearOfStudy, phone });
    res.status(201).json(await member.populate('user', 'name email active'));
  } catch (err) {
    await User.findByIdAndDelete(user._id);
    throw err;
  }
});
export default router;
