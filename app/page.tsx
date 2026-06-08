'use client';

import { useState } from 'react';

type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
};

export default function Home() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function sendMessage() {
    const prompt = message.trim();
    if (!prompt || loading) return;

    setMessages((current) => [...current, { role: 'user', content: prompt }]);
    setMessage('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: prompt }),
      });

      const raw = await res.text();

      let data: any = null;
      try {
        data = raw ? JSON.parse(raw) : null;
      } catch {
        data = null;
      }

      setMessages((current) => [
        ...current,
        {
          role: 'assistant',
          content:
            data?.reply ||
            data?.error ||
            raw ||
            `Request failed with status ${res.status}.`,
        },
      ]);
    } catch {
      setMessages((current) => [
        ...current,
        {
          role: 'assistant',
          content: "I couldn't reach the server just now.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#07080f] text-white">
      <div className="mx-auto flex min-h-screen w-full max-w-4xl flex-col px-4 py-6">
        <header className="mb-4 rounded-2xl border border-white/10 bg-white/5 px-4 py-4">
          <p className="text-xs uppercase tracking-[0.3em] text-violet-200/80">
            General AI Agent
          </p>
          <h1 className="mt-2 text-2xl font-semibold">Sybill Trelawney</h1>
          <p className="mt-1 text-sm text-slate-300">
            A calm assistant for questions, plans, and general help.
          </p>
        </header>

        <section className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0a1020]">
          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            {messages.length === 0 ? (
              <div className="flex h-full min-h-[320px] items-center justify-center">
                <p className="text-slate-300">
                  Ask Sybill Trelawney something to begin.
                </p>
              </div>
            ) : (
              messages.map((item, index) => (
                <div
                  key={index}
                  className={`flex ${
                    item.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 ${
                      item.role === 'user'
                        ? 'bg-violet-400/20 text-violet-50'
                        : 'bg-white/10 text-white'
                    }`}
                  >
                    <div className="mb-2 text-[11px] uppercase tracking-[0.2em] text-slate-400">
                      {item.role === 'user' ? 'You' : 'Sybill'}
                    </div>
                    <div className="whitespace-pre-wrap">{item.content}</div>
                  </div>
                </div>
              ))
            )}

            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl bg-white/10 px-4 py-3 text-sm text-slate-300">
                  Thinking...
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-white/10 p-4">
            <div className="flex gap-3">
              <textarea
                className="min-h-[56px] flex-1 resize-none rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500"
                placeholder="Ask Sybill Trelawney something..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
              />
              <button
                onClick={sendMessage}
                disabled={loading}
                className="rounded-2xl bg-violet-400 px-5 py-3 text-sm font-semibold text-slate-950 disabled:opacity-50"
              >
                {loading ? 'Working...' : 'Send'}
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
