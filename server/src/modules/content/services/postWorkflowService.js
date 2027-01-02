import { POST_STATUS, ROLE_TO_BLOCK, ROLES } from '../../../constants/roles.js';

export function resolveBlockFromDepartment(departmentCode) {
  if (['DEPT_HR_ADMIN', 'DEPT_FINANCE'].includes(departmentCode)) return 'ADMIN';
  if (['DEPT_EDU_RESEARCH', 'DEPT_LIBRARY', 'DEPT_TESTING'].includes(departmentCode)) return 'SCIENCE';
  if (['CENTER_LANG_ABROAD', 'CENTER_VOCATIONAL', 'CENTER_DIGITIZATION'].includes(departmentCode)) return 'TRAINING';
  return 'INSTITUTE';
}

export function canVpApprovePost(user, post) {
  const map = {
    [ROLES.VP_ADMIN]: 'ADMIN',
    [ROLES.VP_SCIENCE]: 'SCIENCE',
    [ROLES.VP_TRAINING]: 'TRAINING',
  };
  return map[user.roleCode] && map[user.roleCode] === post.blockCode;
}

export function transitionPostWorkflow({ user, post, action, comment, scheduledAt }) {
  const fromStatus = post.status;

  if (action === 'submit_vp') {
    if (![POST_STATUS.DRAFT, POST_STATUS.REJECTED].includes(fromStatus)) {
      throw new Error('Chỉ có thể gửi duyệt từ trạng thái nháp hoặc bị từ chối');
    }
    post.status = POST_STATUS.PENDING_VP;
    post.rejectionReason = undefined;
  } else if (action === 'approve_vp') {
    if (fromStatus !== POST_STATUS.PENDING_VP) {
      throw new Error('Bài viết chưa ở trạng thái chờ Phó Viện trưởng duyệt');
    }
    if (!canVpApprovePost(user, post) && user.roleCode !== ROLES.DIRECTOR) {
      throw new Error('Bạn không phụ trách khối của bài viết này');
    }
    post.approvedVpBy = user._id;
    post.status = POST_STATUS.PENDING_DIRECTOR;
  } else if (action === 'publish') {
    if (user.roleCode !== ROLES.DIRECTOR) {
      throw new Error('Chỉ Viện trưởng mới có quyền xuất bản chính thức');
    }
    if (![POST_STATUS.PENDING_DIRECTOR, POST_STATUS.PENDING_VP, POST_STATUS.SCHEDULED, POST_STATUS.DRAFT].includes(fromStatus)) {
      throw new Error('Trạng thái hiện tại không hợp lệ để xuất bản');
    }
    post.approvedDirectorBy = user._id;
    post.status = POST_STATUS.PUBLISHED;
    post.publishedAt = post.publishedAt || new Date();
  } else if (action === 'schedule') {
    if (user.roleCode !== ROLES.DIRECTOR && !canVpApprovePost(user, post)) {
      throw new Error('Không đủ quyền hẹn lịch xuất bản');
    }
    if (!scheduledAt || new Date(scheduledAt) <= new Date()) {
      throw new Error('Thời gian hẹn xuất bản phải ở tương lai');
    }
    post.scheduledAt = new Date(scheduledAt);
    post.status = POST_STATUS.SCHEDULED;
  } else if (action === 'reject') {
    if (!comment) throw new Error('Vui lòng nhập lý do từ chối');
    if (user.roleCode !== ROLES.DIRECTOR && !canVpApprovePost(user, post)) {
      throw new Error('Không đủ quyền từ chối bài viết này');
    }
    post.rejectionReason = comment;
    post.status = POST_STATUS.REJECTED;
  } else if (action === 'archive') {
    if (user.roleCode !== ROLES.DIRECTOR) {
      throw new Error('Chỉ Viện trưởng mới có quyền lưu trữ bài viết');
    }
    post.status = POST_STATUS.ARCHIVED;
  } else {
    throw new Error('Hành động duyệt không hợp lệ');
  }

  post.approvalHistory.push({
    actorId: user._id,
    roleCode: user.roleCode,
    action,
    fromStatus,
    toStatus: post.status,
    comment,
  });

  return post;
}