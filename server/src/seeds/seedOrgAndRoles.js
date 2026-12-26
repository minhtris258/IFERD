import mongoose from 'mongoose';
import { env } from '../config/env.js';
import Department from '../models/Department.js';
import { RolePermission } from '../models/RolePermission.js';
import User from '../models/User.js';

const ROLES_SEED = [
  { roleCode: 'FOUNDING_COUNCIL', roleName: 'Hội đồng sáng lập', level: 0, dataScope: 'ALL_READ_APPROVE', permissions: ['posts:read', 'finance:read', 'reports:read', 'audit:read'] },
  { roleCode: 'DIRECTOR', roleName: 'Viện trưởng', level: 1, dataScope: 'ALL', permissions: ['*'] },
  { roleCode: 'SCIENTIFIC_COUNCIL', roleName: 'Hội đồng Khoa học & Đào tạo', level: 1, dataScope: 'BLOCK_SCIENCE_ADVISORY', permissions: ['posts:read', 'posts:advise', 'library:read'] },
  { roleCode: 'VP_ADMIN', roleName: 'Phó Viện trưởng Quản trị', level: 2, dataScope: 'BLOCK', permissions: ['users:read', 'finance:read', 'finance:approve', 'posts:read', 'posts:approve_vp'] },
  { roleCode: 'VP_SCIENCE', roleName: 'Phó Viện trưởng Khoa học', level: 2, dataScope: 'BLOCK', permissions: ['posts:read', 'posts:approve_vp', 'library:approve', 'exams:approve'] },
  { roleCode: 'VP_TRAINING', roleName: 'Phó Viện trưởng Đào tạo - Phát triển', level: 2, dataScope: 'BLOCK', permissions: ['posts:read', 'posts:approve_vp', 'courses:approve', 'leads:read', 'digitization:approve'] },
  { roleCode: 'DEPT_HR_ADMIN', roleName: 'P. Tổ chức - Hành chính', level: 3, dataScope: 'DEPARTMENT', permissions: ['users:read', 'users:create', 'users:update', 'posts:create', 'posts:update', 'posts:submit'] },
  { roleCode: 'DEPT_FINANCE', roleName: 'P. Tài chính Kế toán', level: 3, dataScope: 'DEPARTMENT', permissions: ['finance:read', 'finance:create', 'finance:update', 'posts:create', 'posts:submit'] },
  { roleCode: 'DEPT_EDU_RESEARCH', roleName: 'Nghiên cứu giáo dục', level: 3, dataScope: 'DEPARTMENT', permissions: ['posts:create', 'posts:update', 'posts:submit', 'posts:media'] },
  { roleCode: 'DEPT_LIBRARY', roleName: 'Thông tin - Thư viện', level: 3, dataScope: 'DEPARTMENT', permissions: ['library:create', 'library:update', 'posts:create', 'posts:submit', 'posts:media'] },
  { roleCode: 'DEPT_TESTING', roleName: 'Ban Khảo thí - Đánh giá', level: 3, dataScope: 'DEPARTMENT', permissions: ['exams:create', 'exams:update', 'posts:create', 'posts:submit'] },
  { roleCode: 'CENTER_LANG_ABROAD', roleName: 'TT Ngoại ngữ - Tư vấn du học', level: 3, dataScope: 'DEPARTMENT', permissions: ['courses:create', 'courses:update', 'leads:read', 'leads:update', 'posts:create', 'posts:submit'] },
  { roleCode: 'CENTER_VOCATIONAL', roleName: 'TT Đào tạo Kỹ năng nghề', level: 3, dataScope: 'DEPARTMENT', permissions: ['courses:create', 'courses:update', 'leads:read', 'leads:update', 'posts:create', 'posts:submit'] },
  { roleCode: 'CENTER_DIGITIZATION', roleName: 'TT Số hóa Dữ liệu', level: 3, dataScope: 'DEPARTMENT', permissions: ['digitization:create', 'digitization:update', 'leads:read', 'posts:create', 'posts:submit'] },
];

const DEPARTMENTS_SEED = [
  { code: 'INSTITUTE_BOARD', name: 'Ban Lãnh đạo Viện', parentCode: null, blockCode: 'INSTITUTE', level: 1, order: 1 },
  { code: 'VP_ADMIN', name: 'Khối Quản trị', parentCode: 'INSTITUTE_BOARD', blockCode: 'ADMIN', level: 2, order: 2 },
  { code: 'VP_SCIENCE', name: 'Khối Khoa học', parentCode: 'INSTITUTE_BOARD', blockCode: 'SCIENCE', level: 2, order: 3 },
  { code: 'VP_TRAINING', name: 'Khối Đào tạo - Phát triển', parentCode: 'INSTITUTE_BOARD', blockCode: 'TRAINING', level: 2, order: 4 },
  { code: 'DEPT_HR_ADMIN', name: 'P. Tổ chức - Hành chính', parentCode: 'VP_ADMIN', blockCode: 'ADMIN', level: 3, order: 5 },
  { code: 'DEPT_FINANCE', name: 'P. Tài chính Kế toán', parentCode: 'VP_ADMIN', blockCode: 'ADMIN', level: 3, order: 6 },
  { code: 'DEPT_EDU_RESEARCH', name: 'Nghiên cứu giáo dục', parentCode: 'VP_SCIENCE', blockCode: 'SCIENCE', level: 3, order: 7 },
  { code: 'DEPT_LIBRARY', name: 'Thông tin - Thư viện', parentCode: 'VP_SCIENCE', blockCode: 'SCIENCE', level: 3, order: 8 },
  { code: 'DEPT_TESTING', name: 'Ban Khảo thí - Đánh giá', parentCode: 'VP_SCIENCE', blockCode: 'SCIENCE', level: 3, order: 9 },
  { code: 'CENTER_LANG_ABROAD', name: 'TT Ngoại ngữ - Tư vấn du học', parentCode: 'VP_TRAINING', blockCode: 'TRAINING', level: 3, order: 10 },
  { code: 'CENTER_VOCATIONAL', name: 'TT Đào tạo Kỹ năng nghề', parentCode: 'VP_TRAINING', blockCode: 'TRAINING', level: 3, order: 11 },
  { code: 'CENTER_DIGITIZATION', name: 'TT Số hóa Dữ liệu', parentCode: 'VP_TRAINING', blockCode: 'TRAINING', level: 3, order: 12 },
];

async function run() {
  await mongoose.connect(env.mongoUri);

  for (const r of ROLES_SEED) {
    await RolePermission.findOneAndUpdate({ roleCode: r.roleCode }, r, { upsert: true, new: true });
  }
  for (const d of DEPARTMENTS_SEED) {
    await Department.findOneAndUpdate({ code: d.code }, d, { upsert: true, new: true });
  }

  const adminEmail = 'director@iferd.vn';
  const exists = await User.findOne({ email: adminEmail });
  if (!exists) {
    await User.create({
      fullName: 'Viện trưởng IFERD',
      email: adminEmail,
      passwordHash: await User.hashPassword('Iferd@2026'),
      roleCode: 'DIRECTOR',
      departmentCode: 'INSTITUTE_BOARD',
      status: 'active',
    });
  }

  console.log('Seed 14 roles, 12 departments & DIRECTOR hoàn tất.');
  await mongoose.disconnect();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});