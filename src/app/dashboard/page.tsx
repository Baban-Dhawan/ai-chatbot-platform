'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface BotConfig {
  botId: string;
  botName: string;
  welcomeMessage: string;
  status?: string;
}

export default function DashboardPage() {
  const [bots, setBots] = useState<BotConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const fetchBots = async () => {
    try {
      const token = localStorage.getItem('user_token');
      const res = await fetch('/api/bot', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 401) {
        router.push('/');
        return;
      }

      const data = await res.json();
      setBots(data.bots || []);
    } catch (e) {
      console.error('Failed to fetch bots');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBots();
  }, []);

  const handleCreateBot = async () => {
    const name = prompt('Enter a name for your new chatbot project:');
    if (!name?.trim()) return;

    const token = localStorage.getItem('user_token');
    const res = await fetch('/api/bot', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        botName: name.trim(),
        welcomeMessage: `Hello! Welcome to ${name.trim()}.`,
      }),
    });

    const data = await res.json();
    if (data.success) {
      router.push(`/dashboard/${data.bot.botId}`);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user_token');
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center shadow-xs">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-lg">
            🤖
          </div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">Chatbot Manager</h1>
        </div>
        <button
          onClick={handleLogout}
          className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
        >
          Logout
        </button>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl w-full mx-auto p-8 space-y-6">
        <div className="flex justify-between items-center border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Your Projects</h2>
            <p className="text-xs text-slate-500 mt-0.5">Select a project to configure settings and styling.</p>
          </div>
          <button
            onClick={handleCreateBot}
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors shadow-xs"
          >
            + Create New Project
          </button>
        </div>

        {loading ? (
          <div className="text-center py-12 text-slate-400 text-sm">Loading projects...</div>
        ) : bots.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400 space-y-3">
            <p className="text-sm">No chatbot projects found.</p>
            <button
              onClick={handleCreateBot}
              className="text-xs text-indigo-600 font-semibold hover:underline"
            >
              Create your first chatbot project
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {bots.map((bot) => (
              <div
                key={bot.botId}
                onClick={() => router.push(`/dashboard/${bot.botId}`)}
                className="group cursor-pointer bg-white p-6 rounded-2xl border border-slate-200 hover:border-indigo-500 hover:shadow-md transition-all duration-200 flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex justify-between items-start">
                    <h3 className="font-bold text-base text-slate-800 group-hover:text-indigo-600 transition-colors">
                      {bot.botName}
                    </h3>
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 flex-shrink-0" />
                  </div>
                  <p className="text-xs font-mono text-slate-400 mt-1">{bot.botId}</p>
                  <p className="text-xs text-slate-500 mt-3 line-clamp-2">{bot.welcomeMessage}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex justify-between items-center text-xs font-semibold text-indigo-600 group-hover:translate-x-1 transition-transform">
                  <span>Manage Bot</span>
                  <span>→</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
} 