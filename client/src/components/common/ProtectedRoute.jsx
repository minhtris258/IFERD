import { Navigate, useLocation } from 'react-router-dom';

function hasStoredSession() {
  try {
    return Boolean(
      localStorage.getItem('iferd_access_token') ||
        sessionStorage.getItem('iferd_access_token')
    );
  } catch {
    return false;
  }
}

export default function ProtectedRoute({ children }) {
  const location = useLocation();

  if (!hasStoredSession()) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}