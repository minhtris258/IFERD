import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Eye } from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import { iferdApi } from '../../api/iferdClient';
import { notify } from '../../utils/notify';

export default function PostDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    iferdApi
      .getPostBySlug(slug)
      .then((res) => {
        if (!active) return;
        if (res?.redirectTo) {
          const nextSlug = res.redirectTo.split('/').filter(Boolean).pop();
          if (nextSlug && nextSlug !== slug) {
            navigate(`/posts/${nextSlug}`, { replace: true });
            return;
          }
        }
        setPost(res?.data || null);
      })
      .catch((err) => {
        if (!active) return;
        const msg = err?.message || 'Không tìm thấy bài viết.';
        setError(msg);
        notify.error(msg, `post-detail-${slug}`);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, navigate]);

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
      <div className="max-w-4xl mx-auto px-4 py-12">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay lại trang chủ
        </Link>

        {loading && <div className="bg-white rounded-2xl p-8 border border-slate-200 text-sm text-slate-500">Đang tải bài viết...</div>}

        {!loading && error && (
          <div className="bg-white rounded-2xl p-8 border border-red-200 text-sm text-red-700">{error}</div>
        )}

        {!loading && !error && post && (
          <article className="bg-white rounded-2xl p-6 md:p-10 shadow-sm border border-slate-200">
            <h1 className="text-2xl md:text-4xl font-extrabold text-slate-900 mb-4">{post.title}</h1>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pb-6 mb-6 border-b border-slate-100">
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString('vi-VN') : 'IFERD'}
              </span>
              {typeof post.views === 'number' && (
                <span className="inline-flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" />
                  {post.views} lượt xem
                </span>
              )}
            </div>
            <div
              className="prose max-w-none text-slate-700 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: post.contentHtml || '' }}
            />
          </article>
        )}
      </div>
    </PublicLayout>
  );
}