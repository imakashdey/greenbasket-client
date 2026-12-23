'use client';

import { useState } from 'react';
import { Sparkles, X, Send, Loader2 } from 'lucide-react';
import api from '@/lib/api';

interface Message {
  role: 'user' | 'assistant';
  text: string;
}

export default function AIAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      text: 'Hi! I am your GreenBasket AI assistant. Ask me for meal ideas, recipes, or grocery suggestions!',
    },
  ]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const prompt = input.trim();
    if (!prompt || sending) return;

    setMessages((prev) => [...prev, { role: 'user', text: prompt }]);
    setInput('');

    try {
      setSending(true);
      const res = await api.post('/ai/chat', { message: prompt });
      const reply = res.data.data?.reply || res.data.data || 'I found great fresh items for that!';
      setMessages((prev) => [...prev, { role: 'assistant', text: String(reply) }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: 'Sorry, the AI assistant is temporarily unavailable.' },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open && (
        <div className="mb-3 flex h-105 w-80 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:w-96 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between bg-emerald-900 px-4 py-3 text-white dark:bg-emerald-600">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Sparkles className="h-4 w-4" />
              GreenBasket AI
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close AI chat">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`max-w-[85%] rounded-2xl px-3.5 py-2 ${
                  m.role === 'user'
                    ? 'ml-auto bg-emerald-900 text-white dark:bg-emerald-500 dark:text-slate-950'
                    : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100'
                }`}
              >
                {m.text}
              </div>
            ))}
            {sending && (
              <div className="flex w-fit items-center gap-2 rounded-2xl bg-slate-100 px-3.5 py-2 text-xs text-slate-500 dark:bg-slate-800">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Thinking...
              </div>
            )}
          </div>

          <form onSubmit={handleSend} className="flex gap-2 border-t border-slate-200 p-3 dark:border-slate-800">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask for a recipe..."
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-800"
            />
            <button
              type="submit"
              disabled={sending}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-900 text-white dark:bg-emerald-500 dark:text-slate-950"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Toggle AI Assistant"
        className="ml-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-900 text-white shadow-lg transition hover:scale-105 hover:bg-emerald-800 dark:bg-emerald-500 dark:text-slate-950"
      >
        {open ? <X className="h-5 w-5" /> : <Sparkles className="h-5 w-5" />}
      </button>
    </div>
  );
}
