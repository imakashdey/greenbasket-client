'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, X, Send, Loader2, Sparkles } from 'lucide-react';
import api from '@/lib/api';
import { useCart } from '@/context/CartContext';

interface Message {
  role: 'user' | 'assistant';
  text: string;
}

const QUICK_PROMPTS = [
  'Suggest a healthy weekly grocery list',
  'What can I cook with chicken & vegetables?',
  'Show me affordable fruits & dairy items',
];

export default function AIAssistant() {
  const { drawerOpen } = useCart();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      text: 'Hi! I am your GreenBasket AI assistant. Ask me for meal ideas, weekly shopping lists, or product recommendations!',
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, sending, open]);

  if (drawerOpen) return null;

  const sendMessage = async (promptText: string) => {
    const prompt = promptText.trim();
    if (!prompt || sending) return;

    setMessages((prev) => [...prev, { role: 'user', text: prompt }]);
    setInput('');

    try {
      setSending(true);
      const res = await api.post('/ai/chat', { message: prompt });
      const reply =
        res.data.data?.reply || res.data.data || 'I found great fresh items for your request!';
      setMessages((prev) => [...prev, { role: 'assistant', text: String(reply) }]);
    } catch (error: unknown) {
      const msg =
        typeof error === 'object' && error !== null && 'response' in error
          ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: msg || 'Sorry, the AI assistant is temporarily unavailable. Please try again shortly.',
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="mb-3 flex h-[28rem] w-80 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:w-96 dark:border-white/10 dark:bg-black"
          >
            <div className="flex items-center justify-between bg-emerald-900 px-4 py-3 text-white dark:bg-emerald-600">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Bot className="h-4 w-4" />
                GreenBasket AI Assistant
              </div>
              <button
                onClick={() => setOpen(false)}
                aria-label="Close AI chat"
                className="rounded-lg p-1 transition hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    m.role === 'user'
                      ? 'ml-auto bg-emerald-900 text-white dark:bg-emerald-500 dark:text-black'
                      : 'bg-slate-100 text-slate-800 dark:bg-zinc-900 dark:text-zinc-100'
                  }`}
                >
                  {m.text}
                </div>
              ))}

              {messages.length === 1 && !sending && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void sendMessage(q)}
                      className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}

              {sending && (
                <div className="flex w-fit items-center gap-2 rounded-2xl bg-slate-100 px-3.5 py-2 text-xs text-slate-500 dark:bg-zinc-900">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Thinking...
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit} className="flex gap-2 border-t border-slate-200 p-3 dark:border-white/10">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about groceries or recipes..."
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-600 dark:border-white/10 dark:bg-zinc-950 dark:text-white"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                aria-label="Send message"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-900 text-white transition hover:bg-emerald-800 disabled:opacity-40 dark:bg-emerald-500 dark:text-black"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen((o) => !o)}
        aria-label="Toggle AI Assistant"
        className="ml-auto flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-900 px-4 py-3 text-xs font-bold text-white shadow-xl transition hover:bg-emerald-800 dark:bg-emerald-500 dark:text-black dark:hover:bg-emerald-400"
      >
        {open ? (
          <X className="h-4 w-4" />
        ) : (
          <>
            <span className="relative flex h-6 w-6 items-center justify-center rounded-full bg-white/15 dark:bg-black/15">
              <Bot className="h-4 w-4" />
              <Sparkles className="absolute -right-1 -top-1 h-2.5 w-2.5 text-emerald-300 dark:text-emerald-950" />
            </span>
            <span>Ask AI</span>
          </>
        )}
      </motion.button>
    </div>
  );
}
