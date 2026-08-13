'use client';

import { useState } from 'react';
import { Send, CheckCircle2 } from 'lucide-react';

export interface LeadCaptureCardProps {
  botId: string;
  onSubmitSuccess?: () => void;
}

export function LeadCaptureCard({ botId, onSubmitSuccess }: LeadCaptureCardProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setLoading(true);

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ botId, name, email }),
      });

      if (res.ok) {
        setSubmitted(true);
        if (onSubmitSuccess) onSubmitSuccess();
      }
    } catch (err) {
      console.error('Failed to submit lead:', err);
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center space-y-1 my-2">
        <CheckCircle2 className="w-5 h-5 text-emerald-600 mx-auto" />
        <p className="text-xs font-semibold text-emerald-900">Thank you!</p>
        <p className="text-[11px] text-emerald-700">We’ve received your details and will be in touch shortly.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-3 space-y-2 shadow-xs my-2">
      <p className="text-xs font-semibold text-slate-800">Get in touch with our team</p>
      <input
        type="text"
        placeholder="Your Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
        className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-md outline-none focus:border-indigo-500"
      />
      <input
        type="email"
        placeholder="Your Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-md outline-none focus:border-indigo-500"
      />
      <button
        type="submit"
        disabled={loading}
        className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs rounded-md transition-colors flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
      >
        {loading ? 'Sending...' : 'Submit'}
        <Send className="w-3 h-3" />
      </button>
    </form>
  );
}