import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './src/models/User.js';
import Category from './src/models/Category.js';
import Book from './src/models/Book.js';
import Member from './src/models/Member.js';

await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/smart_library');
const adminEmail = 'admin@smartlibrary.com';
let admin = await User.findOne({ email: adminEmail });
if (!admin) admin = await User.create({ name: 'Library Administrator', email: adminEmail, password: await bcrypt.hash('Admin@123', 10), role: 'admin' });

const categoryNames = ['Database Systems', 'Programming', 'Networking', 'Artificial Intelligence', 'Computer Science'];
const categories = {};
for (const name of categoryNames) categories[name] = await Category.findOneAndUpdate({ name }, { name }, { upsert: true, new: true, setDefaultsOnInsert: true });

const sampleBooks = [
  { title: 'Database System Concepts', isbn: '978007 arm001'.replace(' ', ''), authors: ['Abraham Silberschatz', 'Henry Korth'], publisher: 'McGraw Hill', category: categories['Database Systems']._id, publishedYear: 2019, shelfLocation: 'A-01', totalCopies: 5, availableCopies: 5, description: 'A textbook covering database system concepts.' },
  { title: 'Learning JavaScript', isbn: '9781491952023', authors: ['Ethan Brown'], publisher: 'O Reilly', category: categories.Programming._id, publishedYear: 2016, shelfLocation: 'B-02', totalCopies: 4, availableCopies: 4, description: 'A practical guide to JavaScript.' },
  { title: 'Computer Networking: A Top-Down Approach', isbn: '9780136681557', authors: ['James Kurose', 'Keith Ross'], publisher: 'Pearson', category: categories.Networking._id, publishedYear: 2021, shelfLocation: 'C-01', totalCopies: 3, availableCopies: 3, description: 'Networking principles and applications.' },
  { title: 'Artificial Intelligence: A Modern Approach', isbn: '9780134610993', authors: ['Stuart Russell', 'Peter Norvig'], publisher: 'Pearson', category: categories['Artificial Intelligence']._id, publishedYear: 2020, shelfLocation: 'D-01', totalCopies: 2, availableCopies: 2, description: 'Foundational AI textbook.' }
];
for (const b of sampleBooks) await Book.findOneAndUpdate({ isbn: b.isbn }, b, { upsert: true, new: true, setDefaultsOnInsert: true });

const demoEmail = 'student@smartlibrary.com';
let student = await User.findOne({ email: demoEmail });
if (!student) student = await User.create({ name: 'Rahul Sharma', email: demoEmail, password: await bcrypt.hash('Student@123', 10), role: 'student' });
await Member.findOneAndUpdate({ user: student._id }, { user: student._id, memberCode: 'LIB2026001', department: 'Computer Science', course: 'B.Tech CSE', yearOfStudy: 2, phone: '9876543210' }, { upsert: true, new: true, setDefaultsOnInsert: true });

console.log('Seed complete.');
console.log('Admin: admin@smartlibrary.com / Admin@123');
console.log('Student: student@smartlibrary.com / Student@123');
await mongoose.disconnect();
