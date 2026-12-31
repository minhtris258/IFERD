import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import PublicLayout from '../../layouts/PublicLayout';
import RegisterCard from '../../components/auth/RegisterCard';

const API_BASE = import.meta.env.VITE_API_BASE_URL;

export default function RegisterPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);

  const from = location.state?.from || '/admin';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }

    if (!acceptTerms) {
      setError('Vui lòng đồng ý với điều khoản sử dụng và chính sách bảo mật.');
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.message || 'Đăng ký tài khoản không thành công.');
      }

      if (data?.accessToken) {
        localStorage.setItem('iferd_access_token', data.accessToken);
        if (data.user) {
          localStorage.setItem('iferd_user', JSON.stringify(data.user));
        }
        navigate(from, { replace: true });
        return;
      }

      navigate('/dang-nhap', {
        replace: true,
        state: {
          from,
          registeredEmail: email.trim(),
        },
      });
    } catch (err) {
      setError(err?.message || 'Không thể kết nối máy chủ đăng ký.');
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
      isRegisterOpen={isRegisterOpen}
      onOpenRegister={() => setIsRegisterOpen(true)}
      onCloseRegister={() => setIsRegisterOpen(false)}
    >
      <RegisterCard
        fullName={fullName}
        email={email}
        phone={phone}
        password={password}
        confirmPassword={confirmPassword}
        acceptTerms={acceptTerms}
        submitting={submitting}
        error={error}
        onFullNameChange={setFullName}
        onEmailChange={setEmail}
        onPhoneChange={setPhone}
        onPasswordChange={setPassword}
        onConfirmPasswordChange={setConfirmPassword}
        onAcceptTermsChange={setAcceptTerms}
        onSubmit={handleSubmit}
        onOpenLogin={() => navigate('/dang-nhap', { state: { from } })}
      />
    </PublicLayout>
  );
}