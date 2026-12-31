import { Navigate, Route, Routes } from 'react-router-dom';
import Home from '../pages/public/Home';
import PostDetail from '../pages/public/PostDetail';
import PageDetail from '../pages/public/PageDetail';
import ArchivePage from '../pages/public/ArchivePage';
import PreviewPage from '../pages/public/PreviewPage';
import LoginPage from '../pages/auth/LoginPage';
import ProtectedRoute from '../components/common/ProtectedRoute';
import DashboardPage from '../pages/admin/DashboardPage';
import PostsPage from '../pages/admin/PostsPage';
import PostEditorPage from '../pages/admin/PostEditorPage';
import PagesPage from '../pages/admin/PagesPage';
import PageEditorPage from '../pages/admin/PageEditorPage';
import PostTypesPage from '../pages/admin/PostTypesPage';
import CategoriesPage from '../pages/admin/CategoriesPage';
import TaxonomiesPage from '../pages/admin/TaxonomiesPage';
import MediaLibraryPage from '../pages/admin/MediaLibraryPage';
import BlocksPage from '../pages/admin/BlocksPage';
import AppearancePage from '../pages/admin/AppearancePage';
import UsersPage from '../pages/admin/UsersPage';
import AuditLogsPage from '../pages/admin/AuditLogsPage';
<<<<<<< HEAD
import RegisterPage from '../pages/auth/RegisterPage';
=======
import MenusPage from '../pages/admin/MenusPage';
import ToolsPage from '../pages/admin/ToolsPage';
import ProfilePage from '../pages/admin/ProfilePage';
>>>>>>> d87e00a205b12627aeade1179d4ffdde29f910f4

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Home />} />
      <Route path="/posts/:slug" element={<PostDetail />} />
      <Route path="/pages/:slug" element={<PageDetail />} />
      <Route path="/post-types/:slug" element={<ArchivePage type="post_type" />} />
      <Route path="/categories/:slug" element={<ArchivePage type="category" />} />
      <Route path="/tags/:slug" element={<ArchivePage type="tag" />} />
      <Route path="/preview/:kind/:slug" element={<PreviewPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/dang-nhap" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/dang-ky" element={<RegisterPage />} />

      {/* Admin routes */}
      <Route path="/admin" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
      <Route path="/admin/posts" element={<ProtectedRoute><PostsPage /></ProtectedRoute>} />
      <Route path="/admin/posts/new" element={<ProtectedRoute><PostEditorPage /></ProtectedRoute>} />
      <Route path="/admin/posts/:id/edit" element={<ProtectedRoute><PostEditorPage /></ProtectedRoute>} />
      <Route path="/admin/pages" element={<ProtectedRoute><PagesPage /></ProtectedRoute>} />
      <Route path="/admin/pages/new" element={<ProtectedRoute><PageEditorPage /></ProtectedRoute>} />
      <Route path="/admin/pages/:id/edit" element={<ProtectedRoute><PageEditorPage /></ProtectedRoute>} />
      <Route path="/admin/post-types" element={<ProtectedRoute><PostTypesPage /></ProtectedRoute>} />
      <Route path="/admin/categories" element={<ProtectedRoute><CategoriesPage /></ProtectedRoute>} />
      <Route path="/admin/taxonomies" element={<ProtectedRoute><TaxonomiesPage /></ProtectedRoute>} />
      <Route path="/admin/media" element={<ProtectedRoute><MediaLibraryPage /></ProtectedRoute>} />
      <Route path="/admin/blocks" element={<ProtectedRoute><BlocksPage /></ProtectedRoute>} />
      <Route path="/admin/appearance" element={<ProtectedRoute><AppearancePage /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute><UsersPage /></ProtectedRoute>} />
      <Route path="/admin/audit-logs" element={<ProtectedRoute><AuditLogsPage /></ProtectedRoute>} />
      <Route path="/admin/menus" element={<ProtectedRoute><MenusPage /></ProtectedRoute>} />
      <Route path="/admin/tools" element={<ProtectedRoute><ToolsPage /></ProtectedRoute>} />
      <Route path="/admin/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}