import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../src/models/User.js';
import { RolePermission } from '../src/models/RolePermission.js';
import Department from '../src/models/Department.js';
import { connectDatabase } from '../src/config/db.js';

async function main() {
  await connectDatabase(process.env.MONGODB_URI);
  await RolePermission.findOneAndUpdate(
    { roleCode: 'DIRECTOR' },
    {
      roleCode: 'DIRECTOR',
      roleName: 'Viện trưởng',
      level: 1,
      dataScope: 'ALL',
      permissions: ['*'],
    },
    { upsert: true }
  );

  await Department.findOneAndUpdate(
    { code: 'INSTITUTE_BOARD' },
    {
      code: 'INSTITUTE_BOARD',
      name: 'Ban Lãnh đạo Viện',
      parentCode: null,
      blockCode: 'INSTITUTE',
      level: 1,
      order: 1,
    },
    { upsert: true }
  );

  const email = 'director@iferd.vn';
  const passwordHash = await User.hashPassword('Iferd@2026');

  const user = await User.findOneAndUpdate(
    { email },
    {
      $set: {
        fullName: 'Viện trưởng IFERD',
        email,
        passwordHash,
        roleCode: 'DIRECTOR',
        departmentCode: 'INSTITUTE_BOARD',
        status: 'active',
        failedLoginAttempts: 0,
        lockUntil: null,
      },
      $inc: { tokenVersion: 1 },
    },
    { upsert: true, new: true }
  );

  console.log('READY:', user.email, user.roleCode, user.status);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
