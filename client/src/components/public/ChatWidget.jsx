import { useState } from 'react';
import { MessageSquare, X, Send, Bot, User, PhoneCall, Sparkles } from 'lucide-react';
import { iferdApi } from '../../api/iferdClient';

const QUICK_PROMPTS = [
  'Tư vấn du học Đức / Nhật',
  'Lịch khai giảng ngoại ngữ',
  'Tra cứu chứng chỉ & khảo thí',
];

export default function ChatWidget({ onOpenRegister }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'bot',
      text: 'Xin chào! Trợ lý IFERD có thể hỗ trợ bạn về đào tạo, du học, khảo thí hoặc số hóa dữ liệu.',
    },
  ]);

  const sendMessage = async (rawText) => {
    const text = String(rawText ?? input).trim();
    if (!text || sending) return;

    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, sender: 'user', text }]);
    setInput('');
    setSending(true);

    try {
      const data = await iferdApi.sendChat(text);
      const reply =
        data?.reply ||
        data?.data?.reply ||
        'Cảm ơn bạn đã liên hệ IFERD. Bạn có thể mở form đăng ký để chuyên viên gọi lại trong 24h.';
      setMessages((prev) => [...prev, { id: `b-${Date.now()}`, sender: 'bot', text: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          sender: 'bot',
          text: 'Hiện chưa kết nối được máy chủ chat. Vui lòng để lại thông tin ở form tư vấn hoặc gọi 1900 xxxx.',
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open && (
        <div className="mb-3 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
          <div className="bg-blue-900 text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center">
                <Bot className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <div className="text-sm font-bold leading-tight">Hỗ trợ trực tuyến IFERD</div>
                <div className="text-[11px] text-blue-200">Đang hoạt động</div>
              </div>
            </div>
            <button type="button" onClick={() => setOpen(false)} className="p-1.5 rounded-lg hover:bg-white/10" aria-label="Đóng chat">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3.5 space-y-3 max-h-80 overflow-y-auto bg-slate-50 text-sm">
            {messages.map((m) => (
              <div key={m.id} className={`flex items-start gap-2 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                {m.sender === 'bot' && (
                  <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-800 flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-4 h-4" />
                  </div>
                )}
                <div
                  className={`max-w-[78%] px-3.5 py-2 rounded-2xl leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-blue-800 text-white rounded-br-sm'
                      : 'bg-white text-slate-700 border border-slate-200 rounded-bl-sm'
                  }`}
                >
                  {m.text}
                </div>
                {m.sender === 'user' && (
                  <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}

            <div className="flex flex-wrap gap-1.5 pt-1">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="text-[11px] bg-white hover:bg-blue-50 text-blue-800 border border-blue-200 px-2.5 py-1 rounded-full inline-flex items-center gap-1"
                >
                  <Sparkles className="w-3 h-3" />
                  {q}
                </button>
              ))}
            </div>
          </div>

          <div className="px-3.5 py-2 bg-amber-50 border-t border-amber-200/70 flex items-center justify-between text-xs">
            <span className="text-amber-900 flex items-center gap-1.5">
              <PhoneCall className="w-3.5 h-3.5" /> Cần tư vấn sâu?
            </span>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onOpenRegister?.();
              }}
              className="font-bold text-blue-800 hover:underline"
            >
              Mở form đăng ký
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Nhập câu hỏi..."
              className="flex-1 text-sm px-3 py-2 rounded-xl bg-slate-100 outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={sending}
              className="p-2.5 rounded-xl bg-blue-800 hover:bg-blue-700 disabled:opacity-50 text-white"
              aria-label="Gửi tin nhắn"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="ml-auto flex items-center gap-2 bg-blue-800 hover:bg-blue-700 text-white font-semibold text-sm px-4 py-3 rounded-full shadow-xl transition"
        aria-label="Mở boxchat hỗ trợ"
      >
        {open ? <X className="w-5 h-5" /> : <MessageSquare className="w-5 h-5" />}
        <span className="hidden sm:inline">{open ? 'Đóng chat' : 'Chat IFERD'}</span>
      </button>
    </div>
  );
}