import React, { useState } from 'react';
import { Sparkles, X, Send, Maximize2 } from 'lucide-react';
import { askAiTutor } from '../services/aiService.js';
import MarkdownMessage from './MarkdownMessage.jsx';

export default function FloatingAiWidget({ student, currentBookTitle, onExpandFull }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'init',
      role: 'assistant',
      text: 'Hi! Need a quick explanation, code example, or study tip?',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const text = input.trim();
    setInput('');
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text }]);
    setLoading(true);

    try {
      const res = await askAiTutor({
        mode: 'chat',
        message: text,
        history: messages.slice(-4),
        bookTitle: currentBookTitle || 'Computer Science & Defensive Security',
        weakTopics: student?.weakTopics || [],
        studentName: student?.displayName || 'Student',
      });
      setMessages((prev) => [...prev, { id: `a-${Date.now()}`, role: 'assistant', text: res.reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { id: `e-${Date.now()}`, role: 'assistant', text: err.message },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="px-4 py-3 rounded-full bg-gradient-to-r from-[#1B4332] to-[#2D6A4F] hover:from-[#235640] hover:to-[#377F5F] text-white text-xs font-semibold shadow-2xl border border-[#D4AF37]/40 flex items-center gap-2 transition-transform hover:scale-105"
        >
          <Sparkles className="w-4 h-4 text-[#E9C46A]" />
          <span>AI Teacher</span>
        </button>
      ) : (
        <div className="w-[340px] sm:w-[380px] rounded-2xl border border-[#D4AF37]/35 bg-white dark:bg-[#121916] shadow-2xl overflow-hidden flex flex-col max-h-[480px]">
          <div className="px-4 py-3 bg-[#1B4332] text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#E9C46A]" />
              <span className="text-xs font-semibold">AI Personal Teacher</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onExpandFull();
                }}
                aria-label="Open full AI Teacher view"
                className="p-1.5 rounded-lg hover:bg-white/10"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Minimize AI chat"
                className="p-1.5 rounded-lg hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] px-3 py-2 rounded-xl leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-[#1B4332] text-white whitespace-pre-wrap'
                      : 'bg-emerald-950/[0.04] dark:bg-[#0D1311] border border-emerald-950/10 dark:border-[#D4AF37]/25 text-slate-800 dark:text-emerald-50'
                  }`}
                >
                  {m.role === 'user' ? m.text : <MarkdownMessage content={m.text} />}
                </div>
              </div>
            ))}
            {loading && <p className="text-slate-400">Thinking...</p>}
          </div>

          <form
            onSubmit={handleSend}
            className="p-3 border-t border-emerald-950/10 dark:border-[#D4AF37]/25 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything..."
              className="flex-1 px-3 py-2 rounded-lg border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs text-slate-900 dark:text-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-2 rounded-lg bg-[#1B4332] text-white disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
