'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import {
  Loader2,
  Mail,
  Phone,
  X,
  ArrowLeft,
  MessageSquare,
  User,
  Clock,
  Bot,
} from 'lucide-react';

interface Conversation {
  id: string;
  session_id: string;
  visitor_name: string | null;
  visitor_email: string | null;
  visitor_phone: string | null;
  started_at: string;
  last_message_at: string;
  ended_at: string | null;
  last_page_url: string | null;
  message_count?: number;
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
  message_type: 'text' | 'option' | 'contact_form' | 'support_message';
  page_url: string | null;
}

function shortUrl(url: string) {
  try {
    const u = new URL(url);
    return u.hostname + u.pathname;
  } catch {
    return url;
  }
}

export default function ChatsPage({
  params,
}: {
  params: Promise<{ botId: string }>;
}) {
  const { botId } = use(params);

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [openConversation, setOpenConversation] =
    useState<Conversation | null>(null);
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
          console.error(
            'Failed to load conversations:',
            res.status,
            data
          );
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
      const res = await fetch(
        `/api/conversations?conversationId=${conv.id}`
      );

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

  const formatDate = (date: string) => {
    if (!date) return 'Recently';

    try {
      return new Date(date).toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      });
    } catch {
      return 'Recently';
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f8fc] text-slate-900">
      {/* Background decoration */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-indigo-200/20 rounded-full blur-3xl" />
        <div className="absolute top-[45%] -left-40 w-96 h-96 bg-violet-200/20 rounded-full blur-3xl" />
      </div>

      {/* Top Navigation */}
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Bot className="w-5 h-5 text-white" />
            </div>

            <div>
              <div className="font-bold text-sm text-slate-900">
                Chatbot Studio
              </div>

              <div className="hidden sm:block text-[10px] text-slate-400">
                AI Assistant Platform
              </div>
            </div>
          </div>

          {/* Back */}
          <Link
            href={`/dashboard/${botId}`}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 text-xs font-semibold transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Back to Bot</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2 h-2 rounded-full bg-indigo-500 shadow-sm shadow-indigo-500/50" />

            <span className="text-[11px] font-semibold text-indigo-600 uppercase tracking-wider">
              Conversations
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
                Chats
              </h1>

              <p className="mt-2 text-sm text-slate-500 max-w-xl">
                View and review conversations between visitors and your AI
                assistant.
              </p>
            </div>

            {!loading && (
              <div className="inline-flex items-center gap-2 self-start sm:self-auto px-3 py-2 rounded-xl bg-white border border-slate-200 shadow-sm">
                <MessageSquare className="w-3.5 h-3.5 text-indigo-600" />

                <span className="text-xs font-semibold text-slate-700">
                  {conversations.length}{' '}
                  {conversations.length === 1
                    ? 'conversation'
                    : 'conversations'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Conversations */}
        {loading ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 flex flex-col items-center justify-center">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center mb-3">
              <Loader2 className="w-5 h-5 text-indigo-600 animate-spin" />
            </div>

            <p className="text-sm font-semibold text-slate-700">
              Loading conversations
            </p>

            <p className="text-xs text-slate-400 mt-1">
              Fetching saved chatbot conversations...
            </p>
          </div>
        ) : conversations.length === 0 ? (
          /* Empty State */
          <div className="relative overflow-hidden bg-white border border-slate-200 rounded-3xl p-10 sm:p-16 text-center shadow-sm">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-72 h-40 bg-indigo-100/50 blur-3xl rounded-full" />

            <div className="relative">
              <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-50 to-violet-100 border border-indigo-100 flex items-center justify-center mb-5">
                <MessageSquare className="w-7 h-7 text-indigo-600" />
              </div>

              <h2 className="text-lg font-bold text-slate-900">
                No conversations yet
              </h2>

              <p className="text-sm text-slate-500 max-w-md mx-auto mt-2 leading-relaxed">
                Conversations will appear here once visitors start chatting
                with your AI assistant.
              </p>

              <p className="text-[11px] text-slate-400 max-w-md mx-auto mt-3">
                Visitors who opt out through the &ldquo;just testing?&rdquo;
                prompt will not appear here.
              </p>

              <Link
                href={`/dashboard/${botId}`}
                className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-lg shadow-indigo-500/20 transition-all hover:-translate-y-px"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Bot
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-3 gap-4">
            {conversations.map((conversation) => (
              <button
                key={conversation.id}
                type="button"
                onClick={() => openTranscript(conversation)}
                className="group w-full text-left bg-white border border-slate-200/90 rounded-2xl p-5 cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-xl hover:shadow-slate-900/[0.06]"
              >
                {/* Card top */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-50 to-violet-100 text-indigo-600 flex items-center justify-center shrink-0">
                      <User className="w-5 h-5" />
                    </div>

                    <div className="min-w-0">
                      <h2 className="text-sm font-bold text-slate-800 truncate group-hover:text-indigo-600 transition-colors">
                        {conversation.visitor_name ||
                          'Anonymous visitor'}
                      </h2>

                      <p className="text-[10px] text-slate-400 mt-0.5">
                        {conversation.visitor_email ||
                          'No email provided'}
                      </p>
                      <p className="text-[10px] text-slate-400 truncate mt-0.5">
                        {conversation.visitor_phone || 'No phone number provided'}
                      </p>
                      {conversation.last_page_url && (
                        <p className="text-[10px] text-indigo-500 truncate mt-0.5">
                          {shortUrl(conversation.last_page_url)}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-slate-50 group-hover:bg-indigo-50 text-slate-400 group-hover:text-indigo-600 transition-colors shrink-0">
                    <MessageSquare className="w-3.5 h-3.5" />
                  </div>
                </div>

                {/* Divider */}
                <div className="border-t border-slate-100 my-5" />

                {/* Card bottom */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-400 shrink-0">
                    <Clock className="w-3 h-3" />

                    <span>
                      {formatDate(conversation.last_message_at)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  </div>

                </div>
              </button>
            ))}
          </div>
        )}
      </main>

      {/* Transcript Modal */}
      {openConversation && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-sm"
          onClick={() => setOpenConversation(null)}
        >
          <div
            className="w-full max-w-2xl bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between p-6 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0">
                  <User className="w-5 h-5 text-indigo-600" />
                </div>

                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 truncate">
                    {openConversation.visitor_name ||
                      'Anonymous visitor'}
                  </h3>

                  <p className="text-[11px] text-slate-400 truncate mt-0.5">
                    {openConversation.visitor_email ||
                      'No email provided'}
                  </p>
                  <p className="text-[11px] text-slate-400 truncate mt-0.5">
                    {openConversation.visitor_phone || 'No phone number provided'}
                  </p>
                  {openConversation.last_page_url && (
                    
                      href={openConversation.last_page_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-indigo-500 hover:underline truncate mt-0.5 block"
                    >
                      {openConversation.last_page_url}
                    </a>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOpenConversation(null)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-3 bg-white">
              {loadingMessages ? (
                <div className="min-h-64 flex flex-col items-center justify-center">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center mb-3">
                    <Loader2 className="w-5 h-5 text-indigo-600 animate-spin" />
                  </div>

                  <p className="text-xs font-semibold text-slate-600">
                    Loading transcript
                  </p>

                  <p className="text-[10px] text-slate-400 mt-1">
                    Fetching conversation messages...
                  </p>
                </div>
              ) : (
                messages.map((message) => {
                  let contactFields:
                    | { name?: string; email?: string; phone?: string }
                    | null = null;

                  if (message.message_type === 'contact_form') {
                    try {
                      contactFields = JSON.parse(message.content);
                    } catch {
                      contactFields = null;
                    }
                  }

                  const badge =
                    message.message_type === 'option'
                      ? { label: 'Option selected', icon: '☑️' }
                      : message.message_type === 'contact_form'
                      ? { label: 'Contact info', icon: '📇' }
                      : message.message_type === 'support_message'
                      ? { label: 'Support message', icon: '✉️' }
                      : null;

                  return (
                    <div
                      key={message.id}
                      className={`flex ${
                        message.role === 'user'
                          ? 'justify-end'
                          : 'justify-start'
                      }`}
                    >
                      <div className="max-w-[85%]">
                        {badge && (
                          <div
                            className={`flex items-center gap-1 text-[9px] font-semibold text-slate-400 mb-1 ${
                              message.role === 'user'
                                ? 'justify-end'
                                : 'justify-start'
                            }`}
                          >
                            <span>{badge.icon}</span>
                            <span>{badge.label}</span>
                          </div>
                        )}

                        {contactFields ? (
                          <div className="text-xs bg-indigo-50 border border-indigo-100 text-slate-700 rounded-2xl rounded-br-md px-3.5 py-2.5 space-y-0.5">
                            <div>
                              <strong>Name:</strong>{' '}
                              {contactFields.name || '—'}
                            </div>
                            <div>
                              <strong>Email:</strong>{' '}
                              {contactFields.email || '—'}
                            </div>
                            <div>
                              <strong>Phone:</strong>{' '}
                              {contactFields.phone || '—'}
                            </div>
                          </div>
                        ) : (
                          <div
                            className={`text-xs leading-relaxed px-3.5 py-2.5 ${
                              message.role === 'user'
                                ? 'bg-indigo-600 text-white rounded-2xl rounded-br-md shadow-sm'
                                : 'bg-slate-100 text-slate-700 rounded-2xl rounded-bl-md'
                            }`}
                          >
                            {message.content}
                          </div>
                        )}

                        {message.page_url && (
                          <div
                            className={`text-[9px] text-slate-300 mt-1 truncate ${
                              message.role === 'user'
                                ? 'text-right'
                                : 'text-left'
                            }`}
                          >
                            {message.page_url}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setOpenConversation(null)}
                className="px-4 py-2.5 border border-slate-200 bg-white text-slate-600 font-semibold text-xs rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}