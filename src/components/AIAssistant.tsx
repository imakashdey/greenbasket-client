'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowUp, Loader2, RotateCcw } from 'lucide-react';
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
  const [messages, setMessages] = useState<Message[]>([]);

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
    <div className="fixed bottom-4 right-4 z-40">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="mb-3 flex h-[min(26.5rem,calc(100vh-8.5rem))] w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl sm:w-[24rem] dark:border-white/10 dark:bg-black"
          >
            {/* Header matching modern assistant layout */}
            <div className="flex items-center justify-between bg-gradient-to-r from-emerald-900 to-emerald-700 px-4 py-3.5 text-white dark:from-emerald-600 dark:to-emerald-500 dark:text-black">
              <div className="flex items-center gap-3">
                <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white text-xl font-bold text-emerald-900 shadow-sm dark:bg-black dark:text-emerald-400">
                  ֎
                  <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-400 dark:border-black" />
                </div>
                <div>
                  <p className="text-sm font-bold leading-tight">Assistant</p>
                  <p className="text-[11px] opacity-90">Online · AI shopping help</p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setMessages([])}
                    title="New chat"
                    aria-label="New chat"
                    className="rounded-lg p-1.5 transition hover:bg-white/15 dark:hover:bg-black/15"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close AI chat"
                  className="rounded-lg p-1.5 transition hover:bg-white/15 dark:hover:bg-black/15"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 text-sm">
              {messages.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-3xl font-bold text-emerald-700 shadow-sm dark:bg-emerald-500/15 dark:text-emerald-400">
                    ֎
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    How can I help you today?
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                    GreenBasket AI Assistant
                  </p>

                  <div className="mt-5 flex flex-wrap justify-center gap-1.5">
                    {QUICK_PROMPTS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => void sendMessage(q)}
                        className="rounded-full border border-emerald-200 bg-emerald-50/70 px-3 py-1.5 text-[11px] font-medium text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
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
                  {sending && (
                    <div className="flex w-fit items-center gap-2 rounded-2xl bg-slate-100 px-3.5 py-2 text-xs text-slate-500 dark:bg-zinc-900">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Thinking...
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Rounded Input Box */}
            <form onSubmit={handleSubmit} className="p-3 pt-1">
              <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 focus-within:border-emerald-600 focus-within:ring-2 focus-within:ring-emerald-600/15 dark:border-white/10 dark:bg-zinc-950">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Enter your message..."
                  className="flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
                />
                <button
                  type="submit"
                  disabled={sending || !input.trim()}
                  aria-label="Send message"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-white transition hover:bg-emerald-600 disabled:opacity-40 dark:bg-emerald-500 dark:text-black"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
              </div>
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
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/15 text-base leading-none dark:bg-black/15">
              ֎
            </span>
            <span>Ask AI</span>
          </>
        )}
      </motion.button>
    </div>
  );
}
