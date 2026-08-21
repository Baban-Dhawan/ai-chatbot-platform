'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import {
  Loader2,
  Trash2,
  Mail,
  Phone,
  ArrowLeft,
  Ticket,
  User,
  Clock,
  ExternalLink,
  Bot,
} from 'lucide-react';

interface Lead {
  id: string;
  bot_id: string;
  name: string;
  email: string;
  phone: string | null;
  message: string | null;
  source_url: string | null;
  status: 'new' | 'contacted' | 'converted';
  created_at: string;
}

const STATUS_STYLES: Record<Lead['status'], string> = {
  new: 'bg-indigo-50 text-indigo-700',
  contacted: 'bg-amber-50 text-amber-700',
  converted: 'bg-emerald-50 text-emerald-700',
};

const STATUS_DOT_STYLES: Record<Lead['status'], string> = {
  new: 'bg-indigo-500',
  contacted: 'bg-amber-500',
  converted: 'bg-emerald-500',
};

export default function TicketsPage({
  params,
}: {
  params: Promise<{ botId: string }>;
}) {
  const { botId } = use(params);

  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchLeads = async () => {
    try {
      const res = await fetch(`/api/leads?botId=${botId}`);
      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        setLeads(data.leads || []);
      } else {
        console.error('Failed to load leads:', res.status, data);
      }
    } catch (err) {
      console.error('Failed to load leads:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (botId) fetchLeads();
  }, [botId]);

  const updateStatus = async (
    leadId: string,
    status: Lead['status']
  ) => {
    setUpdatingId(leadId);

    try {
      const res = await fetch('/api/leads', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          leadId,
          status,
        }),
      });

      if (res.ok) {
        setLeads((prev) =>
          prev.map((lead) =>
            lead.id === leadId
              ? {
                  ...lead,
                  status,
                }
              : lead
          )
        );
      }
    } catch (err) {
      console.error('Failed to update lead status:', err);
    } finally {
      setUpdatingId(null);
    }
  };

  const deleteLead = async (leadId: string) => {
    if (!confirm('Delete this ticket? This cannot be undone.')) {
      return;
    }

    setDeletingId(leadId);

    try {
      const res = await fetch(
        `/api/leads?leadId=${encodeURIComponent(leadId)}`,
        {
          method: 'DELETE',
        }
      );

      if (res.ok) {
        setLeads((prev) =>
          prev.filter((lead) => lead.id !== leadId)
        );
      }
    } catch (err) {
      console.error('Failed to delete lead:', err);
    } finally {
      setDeletingId(null);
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

  const newTickets = leads.filter(
    (lead) => lead.status === 'new'
  );

  const contactedTickets = leads.filter(
    (lead) => lead.status === 'contacted'
  );

  const convertedTickets = leads.filter(
    (lead) => lead.status === 'converted'
  );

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

            <span className="hidden sm:inline">
              Back to Bot
            </span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2 h-2 rounded-full bg-indigo-500 shadow-sm shadow-indigo-500/50" />

            <span className="text-[11px] font-semibold text-indigo-600 uppercase tracking-wider">
              Support
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
                Tickets
              </h1>

              <p className="mt-2 text-sm text-slate-500 max-w-xl">
                View and manage support requests captured through
                your AI assistant.
              </p>
            </div>

            {!loading && (
              <div className="inline-flex items-center gap-2 self-start sm:self-auto px-3 py-2 rounded-xl bg-white border border-slate-200 shadow-sm">
                <Ticket className="w-3.5 h-3.5 text-indigo-600" />

                <span className="text-xs font-semibold text-slate-700">
                  {leads.length === 1
                    ? 'Total Ticket: '
                    : 'Total Tickets: '}
                    {leads.length}{' '}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Stats */}
        {!loading && leads.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
            {/* New */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
                    New
                  </p>

                  <p className="text-2xl font-bold text-slate-900 mt-1">
                    {newTickets.length}
                  </p>
                </div>

                <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
                  <Ticket className="w-5 h-5 text-indigo-600" />
                </div>
              </div>
            </div>

            {/* Contacted */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
                    Contacted
                  </p>

                  <p className="text-2xl font-bold text-slate-900 mt-1">
                    {contactedTickets.length}
                  </p>
                </div>

                <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
                  <User className="w-5 h-5 text-amber-600" />
                </div>
              </div>
            </div>

            {/* Converted */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
                    Converted
                  </p>

                  <p className="text-2xl font-bold text-slate-900 mt-1">
                    {convertedTickets.length}
                  </p>
                </div>

                <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
                  <User className="w-5 h-5 text-emerald-600" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tickets */}
        {loading ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 flex flex-col items-center justify-center">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center mb-3">
              <Loader2 className="w-5 h-5 text-indigo-600 animate-spin" />
            </div>

            <p className="text-sm font-semibold text-slate-700">
              Loading tickets
            </p>

            <p className="text-xs text-slate-400 mt-1">
              Fetching support requests...
            </p>
          </div>
        ) : leads.length === 0 ? (
          /* Empty State */
          <div className="relative overflow-hidden bg-white border border-slate-200 rounded-3xl p-10 sm:p-16 text-center shadow-sm">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-72 h-40 bg-indigo-100/50 blur-3xl rounded-full" />

            <div className="relative">
              <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-50 to-violet-100 border border-indigo-100 flex items-center justify-center mb-5">
                <Ticket className="w-7 h-7 text-indigo-600" />
              </div>

              <h2 className="text-lg font-bold text-slate-900">
                No tickets yet
              </h2>

              <p className="text-sm text-slate-500 max-w-md mx-auto mt-2 leading-relaxed">
                Support requests submitted through your chat
                widget will appear here.
              </p>

              <p className="text-[11px] text-slate-400 max-w-md mx-auto mt-3">
                Tickets are created when visitors use the
                &ldquo;Open a ticket&rdquo; or contact support
                option.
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
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {leads.map((lead) => (
              <div
                key={lead.id}
                className="group bg-white border border-slate-200/90 rounded-2xl p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-xl hover:shadow-slate-900/[0.06]"
              >
                {/* Card Top */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-50 to-violet-100 text-indigo-600 flex items-center justify-center shrink-0">
                      <User className="w-5 h-5" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="text-sm font-bold text-slate-800 truncate group-hover:text-indigo-600 transition-colors">
                          {lead.name}
                        </h2>

                        <span
                          className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-[10px] font-bold capitalize ${STATUS_STYLES[lead.status]}`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT_STYLES[lead.status]}`}
                          />

                          {lead.status}
                        </span>
                      </div>

                      <p className="text-[10px] text-slate-400 mt-0.5">
                        Ticket #{lead.id}
                      </p>
                    </div>
                  </div>

                  {/* Delete */}
                  <button
                    type="button"
                    onClick={() => deleteLead(lead.id)}
                    disabled={deletingId === lead.id}
                    title="Delete ticket"
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-50 shrink-0"
                  >
                    {deletingId === lead.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {/* Divider */}
                <div className="border-t border-slate-100 my-5" />

                {/* Contact Information */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-7 h-7 rounded-lg bg-slate-50 flex items-center justify-center shrink-0">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                    </div>

                    <span className="text-xs text-slate-600 truncate">
                      {lead.email}
                    </span>
                  </div>

                  {lead.phone && (
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-7 h-7 rounded-lg bg-slate-50 flex items-center justify-center shrink-0">
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                      </div>

                      <span className="text-xs text-slate-600 truncate">
                        {lead.phone}
                      </span>
                    </div>
                  )}
                </div>

                {/* Message */}
                {lead.message && (
                  <div className="bg-slate-50 border border-slate-100 rounded-xl p-3.5 mb-4">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">
                      Message
                    </p>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      {lead.message}
                    </p>
                  </div>
                )}

                {/* Source URL */}
                {lead.source_url && (
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-7 h-7 rounded-lg bg-slate-50 flex items-center justify-center shrink-0">
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                    </div>

                    <a
                      href={lead.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-[11px] text-indigo-600 hover:text-indigo-700 hover:underline truncate"
                    >
                      {lead.source_url}
                    </a>
                  </div>
                )}

                {/* Card Bottom */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                    <Clock className="w-3 h-3" />

                    <span>
                      {formatDate(lead.created_at)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={lead.status}
                      disabled={updatingId === lead.id}
                      onChange={(e) =>
                        updateStatus(
                          lead.id,
                          e.target.value as Lead['status']
                        )
                      }
                      className="h-8 px-2.5 border border-slate-200 rounded-lg text-[11px] font-semibold text-slate-600 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 bg-white cursor-pointer disabled:opacity-50"
                    >
                      <option value="new">New</option>
                      <option value="contacted">
                        Contacted
                      </option>
                      <option value="converted">
                        Converted
                      </option>
                    </select>

                    {updatingId === lead.id && (
                      <Loader2 className="w-3.5 h-3.5 text-indigo-500 animate-spin" />
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}