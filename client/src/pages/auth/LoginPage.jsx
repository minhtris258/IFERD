import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import PublicLayout from '../../layouts/PublicLayout';
import LoginCard from '../../components/auth/LoginCard';
import { notify } from '../../utils/notify';

const API_BASE = import.meta.env.VITE_API_BASE_URL;
const REGISTER_ROUTE = '/dang-ky';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from || '/admin';
  const registeredEmail = location.state?.registeredEmail || '';

  const [email, setEmail] = useState(registeredEmail);
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (registeredEmail) {
      setEmail(registeredEmail);
    }
  }, [registeredEmail]);

  const handleGoToRegister = () => {
    navigate(REGISTER_ROUTE, { state: { from } });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          password,
          rememberMe,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.accessToken) {
        throw new Error(data?.message || 'Email hoặc mật khẩu không đúng.');
      }

      const storage = rememberMe ? localStorage : sessionStorage;
      storage.setItem('iferd_access_token', data.accessToken);
      if (data.user) {
        storage.setItem('iferd_user', JSON.stringify(data.user));
      }

      notify.success('Đăng nhập thành công.', 'auth-login-success');
      navigate(from, { replace: true });
    } catch (err) {
      notify.error(
        err?.message || 'Không thể kết nối máy chủ xác thực.',
        'auth-login-error'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/?q=${encodeURIComponent(searchQuery.trim())}#news`);
  };

  return (
    <PublicLayout
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      onSearchSubmit={handleSearchSubmit}
      isRegisterOpen={false}
      onOpenRegister={handleGoToRegister}
      onCloseRegister={() => {}}
    >
      <LoginCard
        email={email}
        password={password}
        rememberMe={rememberMe}
        submitting={submitting}
        onEmailChange={setEmail}
        onPasswordChange={setPassword}
        onRememberChange={setRememberMe}
        onSubmit={handleSubmit}
        onOpenRegister={handleGoToRegister}
      />
    </PublicLayout>
  );
}