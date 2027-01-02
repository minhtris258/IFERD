import { useEffect, useRef, useState } from 'react';
import {
  MessageCircleMore,
  X,
  Send,
  Bot,
  PhoneCall,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import { iferdApi } from '../../api/iferdClient';

const QUICK_PROMPTS = [
  'Tư vấn du học Đức / Nhật',
  'Lịch khai giảng ngoại ngữ',
  'Tra cứu chứng chỉ & khảo thí',
];

function formatTime(date = new Date()) {
  return date.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function createWelcomeMessage() {
  return {
    id: 'welcome',
    sender: 'bot',
    text: 'Xin chào! Trợ lý IFERD có thể hỗ trợ bạn về đào tạo ngoại ngữ, du học, khảo thí hoặc số hóa dữ liệu.',
    time: formatTime(new Date()),
  };
}

export default function ChatWidget({ onOpenRegister }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [messages, setMessages] = useState(() => [createWelcomeMessage()]);

  const listRef = useRef(null);
  const inputRef = useRef(null);
  const openRef = useRef(open);
  openRef.current = open;

  useEffect(() => {
    if (!open) return;
    setUnreadCount(0);
    const timer = requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => cancelAnimationFrame(timer);
  }, [open]);

  useEffect(() => {
    if (!open || !listRef.current) return;
    listRef.current.scrollTo({
      top: listRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages, sending, open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const appendBotMessage = (text) => {
    setMessages((prev) => [
      ...prev,
      {
        id: `b-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        sender: 'bot',
        text,
        time: formatTime(new Date()),
      },
    ]);
    if (!openRef.current) {
      setUnreadCount((c) => c + 1);
    }
  };

  const sendMessage = async (rawText) => {
    const text = String(rawText ?? input).trim();
    if (!text || sending) return;

    setMessages((prev) => [
      ...prev,
      {
        id: `u-${Date.now()}`,
        sender: 'user',
        text,
        time: formatTime(new Date()),
      },
    ]);
    setInput('');
    setSending(true);

    try {
      const data = await iferdApi.sendChat(text);
      const reply =
        data?.reply ||
        data?.data?.reply ||
        'Cảm ơn bạn đã liên hệ IFERD. Bạn có thể mở form đăng ký để chuyên viên gọi lại trong 24h.';
      appendBotMessage(reply);
    } catch {
      appendBotMessage(
        'Hiện chưa kết nối được máy chủ chat. Vui lòng để lại thông tin ở form tư vấn hoặc gọi 1900 xxxx.'
      );
    } finally {
      setSending(false);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  };

  const handleReset = () => {
    if (sending) return;
    setMessages([createWelcomeMessage()]);
    setUnreadCount(0);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const hasUserMessages = messages.some((m) => m.sender === 'user');

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end">
      {open && (
        <section
          aria-label="Hỗ trợ trực tuyến IFERD"
          className="mb-3 w-[calc(100vw-2rem)] sm:w-[390px] max-h-[min(560px,calc(100dvh-6.5rem))] bg-white rounded-2xl shadow-[0_20px_50px_rgba(15,23,42,0.24)] border border-slate-200/90 overflow-hidden flex flex-col"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-[#0f3b68] to-[#1d5fa3] text-white px-4 py-3.5 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative w-10 h-10 rounded-xl bg-white/15 border border-white/15 flex items-center justify-center shrink-0">
                <Bot className="w-5 h-5 text-amber-300" />
                <span
                  aria-hidden="true"
                  className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 ring-2 ring-[#0f3b68]"
                />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold leading-tight truncate">
                  Hỗ trợ trực tuyến IFERD
                </div>
                <div className="text-[11px] text-sky-100/90 truncate">
                  Phản hồi nhanh · Tư vấn học thuật
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleReset}
                className="p-1.5 rounded-lg text-sky-100 hover:text-white hover:bg-white/10 transition cursor-pointer"
                title="Làm mới hội thoại"
                aria-label="Làm mới hội thoại"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg text-sky-100 hover:text-white hover:bg-white/10 transition cursor-pointer"
                aria-label="Đóng chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Nội dung tin nhắn */}
          <div
            ref={listRef}
            className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3 bg-slate-50/80 text-sm"
          >
            {messages.map((m) => {
              const isUser = m.sender === 'user';
              return (
                <div
                  key={m.id}
                  className={`flex items-end gap-2 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isUser && (
                    <div className="w-7 h-7 rounded-full bg-[#0f3b68]/10 text-[#0f3b68] flex items-center justify-center shrink-0 mb-4">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}

                  <div className={`max-w-[80%] flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                    <div
                      className={`px-3.5 py-2.5 rounded-2xl leading-relaxed break-words ${
                        isUser
                          ? 'bg-[#0f3b68] text-white rounded-br-sm shadow-sm'
                          : 'bg-white text-slate-700 border border-slate-200/90 rounded-bl-sm shadow-[0_1px_2px_rgba(15,23,42,0.04)]'
                      }`}
                    >
                      {m.text}
                    </div>
                    <span className="text-[10px] text-slate-400 mt-1 px-1">
                      {m.time}
                    </span>
                  </div>
                </div>
              );
            })}

            {sending && (
              <div className="flex items-end gap-2 justify-start">
                <div className="w-7 h-7 rounded-full bg-[#0f3b68]/10 text-[#0f3b68] flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-sm px-3.5 py-2.5 inline-flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:-0.2s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:-0.1s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" />
                </div>
              </div>
            )}

            {!hasUserMessages && (
              <div className="pt-1 space-y-1.5">
                <div className="text-[11px] font-medium text-slate-400 px-0.5">
                  Gợi ý câu hỏi
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      disabled={sending}
                      onClick={() => sendMessage(q)}
                      className="text-xs bg-white hover:bg-sky-50 text-[#0f3b68] border border-slate-200 hover:border-sky-300 px-3 py-1.5 rounded-full inline-flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
                    >
                      <Sparkles className="w-3 h-3 text-amber-500 shrink-0" />
                      <span>{q}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Thanh chuyển sang form đăng ký */}
          <div className="px-4 py-2 bg-amber-50/90 border-t border-amber-200/70 flex items-center justify-between gap-2 text-xs shrink-0">
            <span className="text-amber-950 flex items-center gap-1.5 truncate">
              <PhoneCall className="w-3.5 h-3.5 text-amber-700 shrink-0" />
              <span className="truncate">Cần tư vấn chi tiết?</span>
            </span>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onOpenRegister?.();
              }}
              className="font-bold text-[#0f3b68] hover:underline shrink-0 cursor-pointer"
            >
              Đăng ký ngay
            </button>
          </div>

          {/* Ô nhập */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Nhập câu hỏi của bạn..."
              className="flex-1 text-sm px-3.5 py-2 rounded-xl bg-slate-100 text-slate-800 placeholder:text-slate-400 outline-none focus:bg-white focus:ring-2 focus:ring-[#0f3b68]/25 border border-transparent focus:border-[#0f3b68]/40 transition"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="p-2.5 rounded-xl bg-[#0f3b68] hover:bg-[#0c3056] disabled:opacity-40 disabled:cursor-not-allowed text-white transition shrink-0 cursor-pointer"
              aria-label="Gửi tin nhắn"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      )}

      {/* Nút nổi */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="group relative inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#0f3b68] to-[#195694] hover:from-[#0c3056] hover:to-[#14467a] text-white font-semibold text-sm px-4 py-3 shadow-[0_14px_30px_rgba(15,59,104,0.35)] ring-1 ring-white/20 transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
        aria-expanded={open}
        aria-label={open ? 'Đóng boxchat hỗ trợ' : 'Mở boxchat hỗ trợ'}
      >
        {!open && unreadCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-amber-400/80 animate-ping"
          />
        )}

        <span className="relative w-5 h-5 flex items-center justify-center shrink-0">
          <MessageCircleMore
            strokeWidth={2.2}
            className={`w-5 h-5 transition-all duration-200 ${
              open
                ? 'opacity-0 scale-50 rotate-45 absolute'
                : 'opacity-100 scale-100 rotate-0 group-hover:scale-110'
            }`}
          />
          <X
            strokeWidth={2.25}
            className={`w-5 h-5 transition-all duration-200 ${
              open
                ? 'opacity-100 scale-100 rotate-0'
                : 'opacity-0 scale-50 -rotate-45 absolute'
            }`}
          />
        </span>

        <span className="hidden sm:inline tracking-wide">
          {open ? 'Đóng chat' : 'Chat IFERD'}
        </span>

        {!open && unreadCount > 0 && (
          <span className="relative min-w-5 h-5 px-1.5 rounded-full bg-amber-400 text-slate-950 text-[11px] font-extrabold inline-flex items-center justify-center shadow-sm">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>
    </div>
  );
}