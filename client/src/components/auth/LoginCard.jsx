import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  AlertCircle,
} from 'lucide-react';

export default function LoginCard({
  email,
  password,
  rememberMe,
  submitting,
  error,
  onEmailChange,
  onPasswordChange,
  onRememberChange,
  onSubmit,
  onOpenRegister,
}) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="bg-white max-w-7xl mx-auto px-4 py-12 md:py-16">
      <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden grid lg:grid-cols-12">
        {/* Cột trái: Minh họa căn giữa & phóng to hơn */}
        <div className="lg:col-span-5 flex items-center justify-center">
          <div className="w-full max-w-[340px] sm:max-w-[420px] lg:max-w-[460px] flex items-center justify-center">
            <object
              type="image/svg+xml"
              data="https://cdn.svgator.com/images/2024/02/boy-character-floating.svg"
              aria-label="Floating boy character - Made by SVGator"
              className="w-full h-auto block transform scale-105 md:scale-115 transition-transform duration-300"
            >
              <img
                src="https://cdn.svgator.com/images/2024/02/boy-character-floating.svg"
                alt="Floating boy character - Made by SVGator"
                className="lightense-target w-full h-auto block"
              />
            </object>
          </div>
        </div>

        {/* Cột phải: Form đăng nhập */}
        <div className="lg:col-span-7 p-8 md:p-12 flex flex-col justify-center">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-blue-800 text-white font-bold flex items-center justify-center">
              K
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">Đăng nhập</h1>
              <p className="text-sm text-slate-500">Đăng nhập vào tài khoản của bạn</p>
            </div>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Tài khoản hoặc Email</span>
              <div className="mt-1.5 flex items-center border border-slate-300 rounded-xl px-3.5 focus-within:border-blue-700 focus-within:ring-2 focus-within:ring-blue-100 transition">
                <Mail className="w-4 h-4 text-slate-400 mr-2.5 shrink-0" />
                <input
                  required
                  type="text"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => onEmailChange(e.target.value)}
                  placeholder="Nhập tài khoản hoặc email"
                  className="w-full py-2.5 text-sm outline-none bg-transparent"
                />
              </div>
            </label>

            <label className="block">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                <span>Mật khẩu</span>
                <Link to="/#contact" className="text-blue-700 hover:underline font-medium">
                  Quên mật khẩu?
                </Link>
              </div>
              <div className="mt-1.5 flex items-center border border-slate-300 rounded-xl px-3.5 focus-within:border-blue-700 focus-within:ring-2 focus-within:ring-blue-100 transition">
                <Lock className="w-4 h-4 text-slate-400 mr-2.5 shrink-0" />
                <input
                  required
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => onPasswordChange(e.target.value)}
                  placeholder="Nhập mật khẩu"
                  className="w-full py-2.5 text-sm outline-none bg-transparent"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="text-slate-400 hover:text-slate-700 ml-2"
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </label>

            <div className="flex items-center justify-between pt-1">
              <label className="inline-flex items-center gap-2 text-sm text-slate-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => onRememberChange(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-blue-800 focus:ring-blue-600"
                />
                <span>Ghi nhớ đăng nhập</span>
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
              className="w-full inline-flex items-center justify-center gap-2 bg-blue-800 hover:bg-blue-700 disabled:opacity-60 text-white font-bold py-3 rounded-xl transition shadow-sm"
            >
              <LogIn className="w-4 h-4" />
              {submitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 text-center text-sm text-slate-600">
            Chưa có tài khoản?{' '}
            <button
              type="button"
              onClick={onOpenRegister}
              className="font-bold text-blue-700 hover:underline"
            >
              Đăng ký ngay
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}