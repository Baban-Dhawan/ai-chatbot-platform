'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { Loader2, Trash2, Mail, Phone } from 'lucide-react';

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
  new: 'bg-indigo-100 text-indigo-700',
  contacted: 'bg-amber-100 text-amber-700',
  converted: 'bg-emerald-100 text-emerald-700',
};

export default function TicketsPage({ params }: { params: Promise<{ botId: string }> }) {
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

  const updateStatus = async (leadId: string, status: Lead['status']) => {
    setUpdatingId(leadId);
    try {
      const res = await fetch('/api/leads', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leadId, status }),
      });
      if (res.ok) {
        setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, status } : l)));
      }
    } catch (err) {
      console.error('Failed to update lead status:', err);
    } finally {
      setUpdatingId(null);
    }
  };

  const deleteLead = async (leadId: string) => {
    if (!confirm('Delete this ticket? This cannot be undone.')) return;
    setDeletingId(leadId);
    try {
      const res = await fetch(`/api/leads?leadId=${leadId}`, { method: 'DELETE' });
      if (res.ok) {
        setLeads((prev) => prev.filter((l) => l.id !== leadId));
      }
    } catch (err) {
      console.error('Failed to delete lead:', err);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <Link href={`/dashboard/${botId}`} className="text-xs text-indigo-600 hover:underline">
            ← Back to Bot Config
          </Link>
          <h1 className="text-xl font-bold text-slate-900 mt-1">Tickets</h1>
          <p className="text-xs text-slate-400">Support requests captured from the chat widget for this bot</p>
        </div>

        {loading ? (
          <div className="flex items-center gap-2 text-xs text-slate-400 py-8">
            <Loader2 className="w-4 h-4 animate-spin" />
            Loading tickets...
          </div>
        ) : leads.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-700">No tickets yet</p>
            <p className="text-xs text-slate-400">
              Tickets submitted through the chat widget&apos;s &ldquo;Open a ticket&rdquo; / contact support option will show up here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {leads.map((lead) => (
              <div
                key={lead.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-sm font-bold text-slate-800">{lead.name}</h2>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${STATUS_STYLES[lead.status]}`}
                    >
                      {lead.status}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <Mail className="w-3 h-3" /> {lead.email}
                    </span>
                    {lead.phone && (
                      <span className="flex items-center gap-1">
                        <Phone className="w-3 h-3" /> {lead.phone}
                      </span>
                    )}
                  </div>
                  {lead.message && <p className="text-xs text-slate-600 mt-1">{lead.message}</p>}
                  {lead.source_url && (
                    <p className="text-[11px] text-slate-400 truncate">From: {lead.source_url}</p>
                  )}
                  <p className="text-[11px] text-slate-400">
                    {new Date(lead.created_at).toLocaleString()}
                  </p>
                </div>

                <div className="flex sm:flex-col items-stretch gap-2 shrink-0">
                  <select
                    value={lead.status}
                    disabled={updatingId === lead.id}
                    onChange={(e) => updateStatus(lead.id, e.target.value as Lead['status'])}
                    className="px-2 py-1.5 border border-slate-200 rounded-lg text-xs outline-none focus:border-indigo-500 bg-white cursor-pointer"
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="converted">Converted</option>
                  </select>
                  <button
                    onClick={() => deleteLead(lead.id)}
                    disabled={deletingId === lead.id}
                    title="Delete ticket"
                    className="flex items-center justify-center gap-1 px-2 py-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer text-xs"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}