import { Navigate, Route, Routes } from 'react-router-dom';
import Home from '../pages/public/Home';
import PostDetail from '../pages/public/PostDetail';
import LoginPage from '../pages/auth/LoginPage';
import ProtectedRoute from '../components/common/ProtectedRoute';
import DashboardPage from '../pages/admin/DashboardPage';
import PostsPage from '../pages/admin/PostsPage';
import PostEditorPage from '../pages/admin/PostEditorPage';
import CategoriesPage from '../pages/admin/CategoriesPage';
import AppearancePage from '../pages/admin/AppearancePage';
import UsersPage from '../pages/admin/UsersPage';
import AuditLogsPage from '../pages/admin/AuditLogsPage';
import RegisterPage from '../pages/auth/RegisterPage';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Home />} />
      <Route path="/posts/:slug" element={<PostDetail />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/dang-nhap" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/dang-ky" element={<RegisterPage />} />

      {/* Admin routes */}
      <Route path="/admin" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
      <Route path="/admin/posts" element={<ProtectedRoute><PostsPage /></ProtectedRoute>} />
      <Route path="/admin/posts/new" element={<ProtectedRoute><PostEditorPage /></ProtectedRoute>} />
      <Route path="/admin/posts/:id/edit" element={<ProtectedRoute><PostEditorPage /></ProtectedRoute>} />
      <Route path="/admin/categories" element={<ProtectedRoute><CategoriesPage /></ProtectedRoute>} />
      <Route path="/admin/appearance" element={<ProtectedRoute><AppearancePage /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute><UsersPage /></ProtectedRoute>} />
      <Route path="/admin/audit-logs" element={<ProtectedRoute><AuditLogsPage /></ProtectedRoute>} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}