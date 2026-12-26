import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../src/models/User.js';

await mongoose.connect(process.env.MONGODB_URI);
console.log('DB:', mongoose.connection.name);
const u = await User.findOne({ email: 'director@iferd.vn' }).select('+passwordHash').lean();
console.log('User:', u ? { email: u.email, status: u.status, roleCode: u.roleCode, hashPrefix: u.passwordHash?.slice(0, 10) } : null);
if (u?.passwordHash) {
  const bcrypt = (await import('bcryptjs')).default;
  console.log('Compare Iferd@2026:', await bcrypt.compare('Iferd@2026', u.passwordHash));
}
await mongoose.disconnect();
