import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  UserPlus,
  AlertCircle,
} from 'lucide-react';

export default function RegisterCard({
  fullName,
  email,
  phone,
  password,
  confirmPassword,
  acceptTerms,
  submitting,
  error,
  onFullNameChange,
  onEmailChange,
  onPhoneChange,
  onPasswordChange,
  onConfirmPasswordChange,
  onAcceptTermsChange,
  onSubmit,
  onOpenLogin,
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  return (
    <div className="bg-white max-w-7xl mx-auto px-4 py-12 md:py-16">
      <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden grid lg:grid-cols-12">
        {/* Cột trái: Minh họa căn giữa & phóng to đồng bộ LoginCard */}
        <div className="lg:col-span-5 flex items-center justify-center p-6 lg:p-8">
          <div className="w-full max-w-[340px] sm:max-w-[420px] lg:max-w-[460px] flex items-center justify-center">
            <object
              type="image/svg+xml"
              data="https://cdn.svgator.com/images/2024/02/boy-character-floating.svg"
              aria-label="Floating boy character - Made by SVGator"
              className="w-full h-auto block transform scale-105 md:scale-110 transition-transform duration-300"
            >
              <img
                src="https://cdn.svgator.com/images/2024/02/boy-character-floating.svg"
                alt="Floating boy character - Made by SVGator"
                className="lightense-target w-full h-auto block"
              />
            </object>
          </div>
        </div>

        {/* Cột phải: Form đăng ký */}
        <div className="lg:col-span-7 p-8 md:p-12 flex flex-col justify-center">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-blue-800 text-white font-bold flex items-center justify-center shrink-0">
              K
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">Đăng ký</h1>
              <p className="text-sm text-slate-500">Tạo tài khoản mới để bắt đầu học tập</p>
            </div>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Họ và tên</span>
              <div className="mt-1.5 flex items-center border border-slate-300 rounded-xl px-3.5 focus-within:border-blue-700 focus-within:ring-2 focus-within:ring-blue-100 transition">
                <User className="w-4 h-4 text-slate-400 mr-2.5 shrink-0" />
                <input
                  required
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => onFullNameChange(e.target.value)}
                  placeholder="Nhập họ và tên"
                  className="w-full py-2.5 text-sm outline-none bg-transparent"
                />
              </div>
            </label>

            <div className="grid sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-xs font-semibold text-slate-700">Email</span>
                <div className="mt-1.5 flex items-center border border-slate-300 rounded-xl px-3.5 focus-within:border-blue-700 focus-within:ring-2 focus-within:ring-blue-100 transition">
                  <Mail className="w-4 h-4 text-slate-400 mr-2.5 shrink-0" />
                  <input
                    required
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => onEmailChange(e.target.value)}
                    placeholder="example@email.com"
                    className="w-full py-2.5 text-sm outline-none bg-transparent"
                  />
                </div>
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-slate-700">Số điện thoại</span>
                <div className="mt-1.5 flex items-center border border-slate-300 rounded-xl px-3.5 focus-within:border-blue-700 focus-within:ring-2 focus-within:ring-blue-100 transition">
                  <Phone className="w-4 h-4 text-slate-400 mr-2.5 shrink-0" />
                  <input
                    type="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => onPhoneChange(e.target.value)}
                    placeholder="Nhập số điện thoại"
                    className="w-full py-2.5 text-sm outline-none bg-transparent"
                  />
                </div>
              </label>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-xs font-semibold text-slate-700">Mật khẩu</span>
                <div className="mt-1.5 flex items-center border border-slate-300 rounded-xl px-3.5 focus-within:border-blue-700 focus-within:ring-2 focus-within:ring-blue-100 transition">
                  <Lock className="w-4 h-4 text-slate-400 mr-2.5 shrink-0" />
                  <input
                    required
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => onPasswordChange(e.target.value)}
                    placeholder="Tối thiểu 6 ký tự"
                    className="w-full py-2.5 text-sm outline-none bg-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="text-slate-400 hover:text-slate-700 ml-2 cursor-pointer"
                    aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-slate-700">Xác nhận mật khẩu</span>
                <div className="mt-1.5 flex items-center border border-slate-300 rounded-xl px-3.5 focus-within:border-blue-700 focus-within:ring-2 focus-within:ring-blue-100 transition">
                  <Lock className="w-4 h-4 text-slate-400 mr-2.5 shrink-0" />
                  <input
                    required
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => onConfirmPasswordChange(e.target.value)}
                    placeholder="Nhập lại mật khẩu"
                    className="w-full py-2.5 text-sm outline-none bg-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="text-slate-400 hover:text-slate-700 ml-2 cursor-pointer"
                    aria-label={showConfirmPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </label>
            </div>

            <div className="pt-1">
              <label className="inline-flex items-start gap-2 text-xs sm:text-sm text-slate-600 cursor-pointer select-none">
                <input
                  required
                  type="checkbox"
                  checked={acceptTerms}
                  onChange={(e) => onAcceptTermsChange(e.target.checked)}
                  className="w-4 h-4 mt-0.5 rounded border-slate-300 text-blue-800 focus:ring-blue-600"
                />
                <span>
                  Tôi đồng ý với{' '}
                  <Link to="/#terms" className="text-blue-700 hover:underline font-medium">
                    Điều khoản sử dụng
                  </Link>{' '}
                  và{' '}
                  <Link to="/#privacy" className="text-blue-700 hover:underline font-medium">
                    Chính sách bảo mật
                  </Link>
                </span>
              </label>
            </div>

            {error && (
              <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl p-3">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 bg-blue-800 hover:bg-blue-700 disabled:opacity-60 text-white font-bold py-3 rounded-xl transition shadow-sm cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              {submitting ? 'Đang tạo tài khoản...' : 'Đăng ký'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 text-center text-sm text-slate-600">
            Đã có tài khoản?{' '}
            <button
              type="button"
              onClick={onOpenLogin}
              className="font-bold text-blue-700 hover:underline cursor-pointer"
            >
              Đăng nhập ngay
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}