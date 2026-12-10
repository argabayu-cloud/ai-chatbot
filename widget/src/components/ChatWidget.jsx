import { useEffect, useRef, useState } from 'react';
import MessageBubble from './MessageBubble.jsx';
import QuickReplies from './QuickReplies.jsx';
import { sendChatMessage } from '../services/chatApi.js';

const INITIAL_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Ada yang ingin kamu tanyakan seputar program, pendaftaran, atau kolaborasi di Jadi Kreatif Indonesia? Pilih topik cepat di bawah atau tulis pertanyaanmu langsung ya.',
  suggestWhatsapp: false,
  whatsappUrl: '',
};

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading, isOpen]);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  function handleSelectQuickReply(item) {
    if (isLoading) return;

    const timestamp = Date.now();
    const userMsg = {
      id: `user-${timestamp}`,
      role: 'user',
      content: item.label,
    };
    const botMsg = {
      id: `bot-${timestamp}`,
      role: 'assistant',
      content: item.answer,
      suggestWhatsapp: false,
      whatsappUrl: '',
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed || isLoading) return;

    const timestamp = Date.now();
    const userMsg = {
      id: `user-${timestamp}`,
      role: 'user',
      content: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await sendChatMessage(trimmed);
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          role: 'assistant',
          content: response.reply,
          suggestWhatsapp: response.suggestWhatsapp,
          whatsappUrl: response.whatsappUrl,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-err-${Date.now()}`,
          role: 'assistant',
          content:
            'Maaf, koneksi ke server asisten sedang terkendala. Silakan coba beberapa saat lagi atau hubungi kami melalui email jadikreatifindonesia@gmail.com.',
          suggestWhatsapp: false,
          whatsappUrl: '',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {isOpen ? (
        <section
          aria-label="Jendela Chat JK Assistant"
          className="w-[calc(100vw-2.5rem)] sm:w-[380px] h-[min(540px,calc(100dvh-2.5rem))] bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl shadow-lg flex flex-col overflow-hidden"
        >
          <header className="flex items-center justify-between px-4 py-3 bg-[#FFFFFF] border-b border-[#E2E8F0] shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#1D4ED8] text-[#FFFFFF] flex items-center justify-center font-bold text-xs tracking-wide shrink-0">
                JK
              </div>
              <div>
                <h2 className="text-sm font-semibold text-[#0F172A] leading-tight">
                  JK Assistant
                </h2>
                <p className="text-xs text-[#475569] leading-tight mt-0.5">
                  Jadi Kreatif Indonesia
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Tutup jendela chat"
              className="w-8 h-8 rounded-lg text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC] flex items-center justify-center transition-colors cursor-pointer border-0 bg-transparent"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4 h-4"
                aria-hidden="true"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </header>

          <div className="jk-chat-scrollbar flex-1 overflow-y-auto px-4 py-3.5 bg-[#F8FAFC] flex flex-col gap-3">
            {messages.map((msg, index) => (
              <div key={msg.id} className="flex flex-col gap-3">
                <MessageBubble message={msg} />
                {index === 0 && (
                  <QuickReplies
                    onSelect={handleSelectQuickReply}
                    disabled={isLoading}
                  />
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex items-start">
                <div className="bg-[#FFFFFF] border border-[#E2E8F0] text-[#475569] text-xs px-3.5 py-2.5 rounded-2xl rounded-bl-sm shadow-xs flex items-center gap-1.5">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#1D4ED8] animate-pulse" />
                  <span>Menyiapkan jawaban...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-3 bg-[#FFFFFF] border-t border-[#E2E8F0] flex items-center gap-2 shrink-0"
          >
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Tulis pertanyaanmu..."
              maxLength={1000}
              disabled={isLoading}
              aria-label="Tulis pertanyaan untuk JK Assistant"
              className="flex-1 bg-[#F8FAFC] text-[#0F172A] placeholder-[#475569] text-sm px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] focus:outline-none focus:border-[#1D4ED8] focus:bg-[#FFFFFF] transition-colors disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isLoading}
              aria-label="Kirim pesan"
              className="bg-[#1D4ED8] hover:bg-[#1E40AF] text-[#FFFFFF] h-10 px-3.5 rounded-xl flex items-center justify-center transition-colors cursor-pointer border-0 disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4 h-4"
                aria-hidden="true"
              >
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </form>
        </section>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-expanded={false}
          aria-label="Buka JK Assistant"
          className="bg-[#1D4ED8] hover:bg-[#1E40AF] text-[#FFFFFF] h-12 px-4 rounded-full shadow-lg flex items-center gap-2.5 font-semibold text-sm transition-colors cursor-pointer border-0"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-5 h-5"
            aria-hidden="true"
          >
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          <span>Tanya JK</span>
        </button>
      )}
    </div>
  );
}
