import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  ShieldCheck,
  GraduationCap,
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
    <div className="max-w-5xl mx-auto px-4 py-12 md:py-16">
      <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden grid lg:grid-cols-12">
        {/* Cột trái: Minh họa & thông tin IFERD */}
        <div className="lg:col-span-5 bg-gradient-to-br from-slate-900 via-blue-900 to-blue-700 text-white p-8 md:p-10 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 bg-white/15 px-3 py-1 rounded-full text-xs font-semibold mb-6">
              <ShieldCheck className="w-4 h-4 text-amber-300" />
              Cổng xác thực IFERD
            </div>

            <div className="w-20 h-20 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center mb-6 shadow-lg">
              <GraduationCap className="w-10 h-10 text-amber-300" />
            </div>

            <h2 className="text-2xl font-extrabold leading-snug mb-3">
              Viện Nghiên cứu và Phát triển Giáo dục
            </h2>
            <p className="text-sm text-blue-100 leading-relaxed">
              Đăng nhập để truy cập hệ thống quản trị nội dung, quy trình duyệt bài đa cấp,
              phân quyền theo đơn vị và cổng học tập trực tuyến.
            </p>
          </div>

          <div className="mt-10 pt-6 border-t border-white/15 text-xs text-blue-200 space-y-1">
            <div>Giấy phép: C-38/2011/ĐK-KH&amp;CN</div>
            <div>LMS: lms.iferd.edu.vn</div>
          </div>
        </div>

        {/* Cột phải: Form đăng nhập khớp vinedu.vn/dang-nhap/ */}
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