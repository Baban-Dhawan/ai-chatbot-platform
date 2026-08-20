'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { Loader2, Mail, Phone, X } from 'lucide-react';

interface Conversation {
  id: string;
  session_id: string;
  visitor_name: string | null;
  visitor_email: string | null;
  visitor_phone: string | null;
  started_at: string;
  last_message_at: string;
  ended_at: string | null;
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

export default function ChatsPage({ params }: { params: Promise<{ botId: string }> }) {
  const { botId } = use(params);

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [openConversation, setOpenConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);

  useEffect(() => {
    async function fetchConversations() {
      try {
        const res = await fetch(`/api/conversations?botId=${botId}`);
        const data = await res.json().catch(() => ({}));
        if (res.ok) {
          setConversations(data.conversations || []);
        } else {
          console.error('Failed to load conversations:', res.status, data);
        }
      } catch (err) {
        console.error('Failed to load conversations:', err);
      } finally {
        setLoading(false);
      }
    }
    if (botId) fetchConversations();
  }, [botId]);

  const openTranscript = async (conv: Conversation) => {
    setOpenConversation(conv);
    setLoadingMessages(true);
    try {
      const res = await fetch(`/api/conversations?conversationId=${conv.id}`);
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setMessages(data.messages || []);
      }
    } catch (err) {
      console.error('Failed to load transcript:', err);
    } finally {
      setLoadingMessages(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <Link href={`/dashboard/${botId}`} className="text-xs text-indigo-600 hover:underline">
            ← Back to Bot Config
          </Link>
          <h1 className="text-xl font-bold text-slate-900 mt-1">Chats</h1>
          <p className="text-xs text-slate-400">All saved conversations for this bot</p>
        </div>

        {loading ? (
          <div className="flex items-center gap-2 text-xs text-slate-400 py-8">
            <Loader2 className="w-4 h-4 animate-spin" />
            Loading conversations...
          </div>
        ) : conversations.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-700">No saved conversations yet</p>
            <p className="text-xs text-slate-400">
              Conversations appear here once visitors start chatting (unless they opt out via the
              &ldquo;just testing?&rdquo; prompt).
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {conversations.map((c) => (
              <button
                key={c.id}
                onClick={() => openTranscript(c)}
                className="w-full text-left bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-4 hover:border-indigo-300 transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-800">
                    {c.visitor_name || 'Anonymous visitor'}
                  </p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 mt-0.5">
                    {c.visitor_email && (
                      <span className="flex items-center gap-1">
                        <Mail className="w-3 h-3" /> {c.visitor_email}
                      </span>
                    )}
                    {c.visitor_phone && (
                      <span className="flex items-center gap-1">
                        <Phone className="w-3 h-3" /> {c.visitor_phone}
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[11px] text-slate-400">
                    Last activity: {new Date(c.last_message_at).toLocaleString()}
                  </p>
                  {c.ended_at && <p className="text-[10px] text-slate-400">Ended</p>}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {openConversation && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50"
          onClick={() => setOpenConversation(null)}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-lg max-h-[80vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-slate-100">
              <div>
                <p className="text-sm font-bold text-slate-800">
                  {openConversation.visitor_name || 'Anonymous visitor'}
                </p>
                <p className="text-[11px] text-slate-400">{openConversation.visitor_email}</p>
              </div>
              <button
                onClick={() => setOpenConversation(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {loadingMessages ? (
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Loader2 className="w-4 h-4 animate-spin" /> Loading transcript...
                </div>
              ) : (
                messages.map((m) => (
                  <div
                    key={m.id}
                    className={`max-w-[85%] text-xs px-3 py-2 rounded-xl ${
                      m.role === 'user'
                        ? 'bg-indigo-600 text-white ml-auto rounded-br-none'
                        : 'bg-slate-100 text-slate-700 rounded-bl-none'
                    }`}
                  >
                    {m.content}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}