'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import {
  Loader2,
  Mail,
  Phone,
  X,
  MessageSquare,
  ArrowLeft,
  Clock3,
  Users,
  CircleCheck,
  Search,
  ArrowUpRight,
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
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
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
  const [searchQuery, setSearchQuery] = useState('');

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

  const filteredConversations = conversations.filter((conversation) => {
    const query = searchQuery.toLowerCase().trim();

    if (!query) return true;

    return (
      conversation.visitor_name?.toLowerCase().includes(query) ||
      conversation.visitor_email?.toLowerCase().includes(query) ||
      conversation.visitor_phone?.toLowerCase().includes(query)
    );
  });

  const endedConversations = conversations.filter(
    (conversation) => conversation.ended_at
  );

  const activeConversations = conversations.filter(
    (conversation) => !conversation.ended_at
  );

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

  const formatShortDate = (date: string) => {
    if (!date) return 'Recently';

    try {
      return new Date(date).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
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
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-slate-200/70">
        <div className="max-w-6xl mx-auto px-5 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <MessageSquare className="w-5 h-5 text-white" />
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
            <span className="sm:hidden">Back</span>
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded-full bg-indigo-500 shadow-sm shadow-indigo-500/50" />

              <span className="text-[11px] font-semibold text-indigo-600 uppercase tracking-wider">
                Conversations
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              Chats
            </h1>

            <p className="mt-2 text-sm text-slate-500 max-w-xl">
              View and review conversations between visitors and your AI
              assistant.
            </p>
          </div>

          {/* Bot ID */}
          <div className="bg-white border border-slate-200/80 rounded-xl px-3.5 py-2.5 shadow-sm">
            <p className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider">
              Bot ID
            </p>

            <p className="text-[11px] font-mono text-slate-600 mt-0.5 max-w-[220px] truncate">
              {botId}
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
          {/* Total */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
                  Total Chats
                </p>

                <p className="text-2xl font-bold text-slate-900 mt-1">
                  {conversations.length}
                </p>
              </div>

              <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
                <MessageSquare className="w-5 h-5 text-indigo-600" />
              </div>
            </div>
          </div>

          {/* Active */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
                  Active Chats
                </p>

                <p className="text-2xl font-bold text-slate-900 mt-1">
                  {activeConversations.length}
                </p>
              </div>

              <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
                <CircleCheck className="w-5 h-5 text-emerald-600" />
              </div>
            </div>
          </div>

          {/* Ended */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
                  Completed
                </p>

                <p className="text-2xl font-bold text-slate-900 mt-1">
                  {endedConversations.length}
                </p>
              </div>

              <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
                <Clock3 className="w-5 h-5 text-slate-500" />
              </div>
            </div>
          </div>
        </div>

        {/* Search / Toolbar */}
        {!loading && conversations.length > 0 && (
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between mb-5">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />

              <input
                type="text"
                placeholder="Search visitors..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-10 pl-9 pr-4 bg-white border border-slate-200 rounded-xl text-xs text-slate-700 placeholder:text-slate-400 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 transition-all"
              />
            </div>

            <div className="text-[11px] text-slate-400">
              {filteredConversations.length}{' '}
              {filteredConversations.length === 1
                ? 'conversation'
                : 'conversations'}
            </div>
          </div>
        )}

        {/* Content */}
        {loading ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 flex flex-col items-center justify-center">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center mb-3">
              <Loader2 className="w-5 h-5 text-indigo-600 animate-spin" />
            </div>

            <p className="text-sm font-semibold text-slate-700">
              Loading conversations
            </p>

            <p className="text-xs text-slate-400 mt-1">
              Fetching saved visitor chats...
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

              <Link
                href={`/dashboard/${botId}`}
                className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-lg shadow-indigo-500/20 transition-all hover:-translate-y-px"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Bot
              </Link>
            </div>
          </div>
        ) : filteredConversations.length === 0 ? (
          /* Search Empty State */
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
            <div className="w-12 h-12 mx-auto rounded-xl bg-slate-100 flex items-center justify-center mb-3">
              <Search className="w-5 h-5 text-slate-400" />
            </div>

            <p className="text-sm font-semibold text-slate-700">
              No matching conversations
            </p>

            <p className="text-xs text-slate-400 mt-1">
              Try searching for a different visitor.
            </p>
          </div>
        ) : (
          /* Conversation Cards */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredConversations.map((conversation) => (
              <button
                key={conversation.id}
                type="button"
                onClick={() => openTranscript(conversation)}
                className="group relative w-full text-left bg-white border border-slate-200/90 rounded-2xl p-5 cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-xl hover:shadow-slate-900/[0.06]"
              >
                {/* Card Top */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 bg-gradient-to-br from-indigo-50 to-violet-100 text-indigo-600">
                      <Users className="w-5 h-5" />
                    </div>

                    <div className="min-w-0">
                      <h2 className="text-sm font-bold text-slate-800 truncate group-hover:text-indigo-600 transition-colors">
                        {conversation.visitor_name ||
                          'Anonymous visitor'}
                      </h2>

                      <p className="text-[10px] font-mono text-slate-400 truncate mt-0.5">
                        {conversation.session_id}
                      </p>
                    </div>
                  </div>

                  <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-slate-50 group-hover:bg-indigo-50 text-slate-400 group-hover:text-indigo-600 transition-colors shrink-0">
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                </div>

                {/* Contact Details */}
                {(conversation.visitor_email ||
                  conversation.visitor_phone) && (
                  <>
                    <div className="border-t border-slate-100 my-5" />

                    <div className="space-y-2">
                      {conversation.visitor_email && (
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-6 h-6 rounded-md bg-slate-50 flex items-center justify-center shrink-0">
                            <Mail className="w-3 h-3 text-slate-400" />
                          </div>

                          <span className="text-xs text-slate-500 truncate">
                            {conversation.visitor_email}
                          </span>
                        </div>
                      )}

                      {conversation.visitor_phone && (
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-6 h-6 rounded-md bg-slate-50 flex items-center justify-center shrink-0">
                            <Phone className="w-3 h-3 text-slate-400" />
                          </div>

                          <span className="text-xs text-slate-500 truncate">
                            {conversation.visitor_phone}
                          </span>
                        </div>
                      )}
                    </div>
                  </>
                )}

                {/* Divider */}
                <div className="border-t border-slate-100 my-5" />

                {/* Card Bottom */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-[10px] font-bold shrink-0 ${
                        conversation.ended_at
                          ? 'bg-slate-100 text-slate-500'
                          : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          conversation.ended_at
                            ? 'bg-slate-400'
                            : 'bg-emerald-500'
                        }`}
                      />

                      {conversation.ended_at ? 'Ended' : 'Active'}
                    </span>

                    <span className="text-[10px] text-slate-400 truncate">
                      {formatShortDate(conversation.started_at)}
                    </span>
                  </div>

                  <span className="text-[10px] text-slate-400 text-right shrink-0">
                    {formatDate(conversation.last_message_at)}
                  </span>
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
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setOpenConversation(null);
            }
          }}
        >
          <div className="w-full max-w-lg max-h-[85vh] bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="flex items-start justify-between p-6 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-50 to-violet-100 flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5 text-indigo-600" />
                </div>

                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 truncate">
                    {openConversation.visitor_name ||
                      'Anonymous visitor'}
                  </h3>

                  {openConversation.visitor_email ? (
                    <p className="text-[11px] text-slate-400 truncate mt-0.5">
                      {openConversation.visitor_email}
                    </p>
                  ) : (
                    <p className="text-[11px] text-slate-400">
                      Conversation transcript
                    </p>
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

            {/* Contact Info */}
            {(openConversation.visitor_email ||
              openConversation.visitor_phone) && (
              <div className="px-6 py-3 bg-slate-50 border-b border-slate-100">
                <div className="flex flex-wrap gap-x-4 gap-y-2">
                  {openConversation.visitor_email && (
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                      <Mail className="w-3 h-3 text-slate-400" />
                      {openConversation.visitor_email}
                    </div>
                  )}

                  {openConversation.visitor_phone && (
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                      <Phone className="w-3 h-3 text-slate-400" />
                      {openConversation.visitor_phone}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#fafbfe]">
              {loadingMessages ? (
                <div className="h-full min-h-[240px] flex flex-col items-center justify-center">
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
              ) : messages.length === 0 ? (
                <div className="h-full min-h-[240px] flex flex-col items-center justify-center text-center">
                  <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center mb-3">
                    <MessageSquare className="w-5 h-5 text-slate-400" />
                  </div>

                  <p className="text-xs font-semibold text-slate-600">
                    No messages found
                  </p>
                </div>
              ) : (
                messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${
                      message.role === 'user'
                        ? 'justify-end'
                        : 'justify-start'
                    }`}
                  >
                    <div
                      className={`max-w-[82%] text-xs leading-relaxed px-3.5 py-2.5 shadow-sm ${
                        message.role === 'user'
                          ? 'bg-indigo-600 text-white rounded-2xl rounded-br-md'
                          : 'bg-white border border-slate-200 text-slate-700 rounded-2xl rounded-bl-md'
                      }`}
                    >
                      {message.content}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3 bg-white border-t border-slate-100 flex items-center justify-between">
              <div>
                <p className="text-[9px] font-semibold text-slate-400 uppercase tracking-wide">
                  Started
                </p>

                <p className="text-[10px] text-slate-500 mt-0.5">
                  {formatDate(openConversation.started_at)}
                </p>
              </div>

              <span
                className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-[10px] font-bold ${
                  openConversation.ended_at
                    ? 'bg-slate-100 text-slate-500'
                    : 'bg-emerald-50 text-emerald-700'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    openConversation.ended_at
                      ? 'bg-slate-400'
                      : 'bg-emerald-500'
                  }`}
                />

                {openConversation.ended_at ? 'Ended' : 'Active'}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}