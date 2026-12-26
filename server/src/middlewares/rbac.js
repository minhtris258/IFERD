import { BLOCK_DEPARTMENTS, ROLE_TO_BLOCK, ROLES } from '../constants/roles.js';

export function authorize(requiredPermissions = []) {
  return (req, res, next) => {
    const user = req.user;
    if (!user) return res.status(401).json({ message: 'Chưa xác thực' });

    if (user.roleCode === ROLES.FOUNDING_COUNCIL) {
      const isReadOnly = req.method === 'GET';
      if (!isReadOnly) {
        return res.status(403).json({ message: 'Hội đồng sáng lập chỉ có quyền xem/phê duyệt chiến lược' });
      }
    }

    const userPerms = new Set(user.permissions || []);
    if (user.roleCode === ROLES.DIRECTOR || userPerms.has('*')) {
      return next();
    }

    const missing = requiredPermissions.filter((p) => !userPerms.has(p));
    if (missing.length > 0) {
      return res.status(403).json({
        message: 'Không đủ quyền thực hiện thao tác',
        missingPermissions: missing,
      });
    }

    return next();
  };
}

/**
 * Trả về Mongo filter theo phạm vi đơn vị của user (dùng cho query danh sách/chi tiết)
 */
export function buildScopeFilter(user, baseFilter = {}) {
  const filter = { ...baseFilter, deletedAt: null };

  if (user.roleCode === ROLES.DIRECTOR || user.roleCode === ROLES.FOUNDING_COUNCIL) {
    return filter;
  }

  if (user.roleCode === ROLES.SCIENTIFIC_COUNCIL) {
    return { ...filter, blockCode: 'SCIENCE' };
  }

  if (['VP_ADMIN', 'VP_SCIENCE', 'VP_TRAINING'].includes(user.roleCode)) {
    const block = ROLE_TO_BLOCK[user.roleCode];
    return { ...filter, blockCode: block };
  }

  // Cấp 3: Phòng / Trung tâm
  return { ...filter, departmentCode: user.departmentCode };
}

export function canAccessDocumentScope(user, doc) {
  if (!doc) return false;
  if (user.roleCode === ROLES.DIRECTOR) return true;
  if (user.roleCode === ROLES.FOUNDING_COUNCIL) return false;

  if (user.roleCode === ROLES.SCIENTIFIC_COUNCIL) {
    return doc.blockCode === 'SCIENCE';
  }

  if (['VP_ADMIN', 'VP_SCIENCE', 'VP_TRAINING'].includes(user.roleCode)) {
    const allowedDepts = BLOCK_DEPARTMENTS[ROLE_TO_BLOCK[user.roleCode]] || [];
    return doc.blockCode === ROLE_TO_BLOCK[user.roleCode] || allowedDepts.includes(doc.departmentCode);
  }

  return doc.departmentCode === user.departmentCode;
}