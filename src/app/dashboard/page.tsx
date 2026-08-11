'use client';

import { useState, useEffect } from 'react';
import Script from 'next/script';

interface BotConfig {
  botId: string;
  botName: string;
  welcomeMessage: string;
  systemPrompt: string;
  customCss: string;
}

export default function DashboardPage() {
  const [bots, setBots] = useState<BotConfig[]>([]);
  const [selectedBotId, setSelectedBotId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'general' | 'styling'>('general');

  // Form State
  const [botName, setBotName] = useState('');
  const [welcomeMessage, setWelcomeMessage] = useState('');
  const [systemPrompt, setSystemPrompt] = useState('');
  const [customCss, setCustomCss] = useState('');
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);

  const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';

  const fetchBots = async () => {
    try {
      const res = await fetch('/api/bot');
      const data = await res.json();
      if (data.bots && data.bots.length > 0) {
        setBots(data.bots);
        if (!selectedBotId || !data.bots.some((b: BotConfig) => b.botId === selectedBotId)) {
          setSelectedBotId(data.bots[0].botId);
        }
      } else {
        setBots([]);
        setSelectedBotId('');
      }
    } catch (e) {
      console.error('Failed to fetch bots');
    }
  };

  useEffect(() => {
    fetchBots();
  }, []);

  useEffect(() => {
    if (!selectedBotId) return;
    const current = bots.find((b) => b.botId === selectedBotId);
    if (current) {
      setBotName(current.botName);
      setWelcomeMessage(current.welcomeMessage);
      setSystemPrompt(current.systemPrompt);
      setCustomCss(current.customCss);
    }
  }, [selectedBotId, bots]);

  // Actions: Create, Rename, Delete
  const handleCreateNewBot = async () => {
    const name = prompt('Enter a name for your new chatbot:');
    if (!name?.trim()) return;

    const res = await fetch('/api/bot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        botName: name.trim(),
        welcomeMessage: `Hello! Welcome to ${name.trim()}.`,
      }),
    });

    const data = await res.json();
    if (data.success) {
      await fetchBots();
      setSelectedBotId(data.bot.botId);
    }
  };

  const handleRenameBot = async (e: React.MouseEvent, bot: BotConfig) => {
    e.stopPropagation();
    const newName = prompt('Enter new chatbot name:', bot.botName);
    if (!newName || newName.trim() === '' || newName === bot.botName) return;

    await fetch('/api/bot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...bot,
        botName: newName.trim(),
      }),
    });

    await fetchBots();
  };

  const handleDeleteBot = async (e: React.MouseEvent, botId: string, name: string) => {
    e.stopPropagation();
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return;

    await fetch(`/api/bot?botId=${botId}`, { method: 'DELETE' });
    await fetchBots();
  };

  // Save Configuration
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    await fetch('/api/bot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        botId: selectedBotId,
        botName,
        welcomeMessage,
        systemPrompt,
        customCss,
      }),
    });

    await fetchBots();
    setSaving(false);
    alert('Configuration saved successfully!');
  };

  const embedScript = selectedBotId
    ? `<script src="${baseUrl}/widget.js" data-bot-id="${selectedBotId}" async></script>`
    : '';

  const copyToClipboard = () => {
    navigator.clipboard.writeText(embedScript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const currentBot = bots.find((b) => b.botId === selectedBotId);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center shadow-xs">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-lg">
            🤖
          </div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">Chatbot Manager</h1>
        </div>
        <a href="/" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">
          Logout
        </a>
      </header>

      {/* Main Container */}
      <div className="max-w-7xl w-full mx-auto p-6 md:p-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Your Chatbots List */}
        <div className="md:col-span-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Your Chatbots</h2>
            <button
              onClick={handleCreateNewBot}
              className="inline-flex items-center gap-1 text-xs bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg font-medium transition-colors shadow-xs"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
              </svg>
              Create Bot
            </button>
          </div>

          <div className="space-y-2.5">
            {bots.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">No chatbots found. Create one to get started!</p>
            ) : (
              bots.map((bot) => {
                const isSelected = selectedBotId === bot.botId;
                return (
                  <div
                    key={bot.botId}
                    onClick={() => setSelectedBotId(bot.botId)}
                    className={`group cursor-pointer p-3.5 rounded-xl border transition-all duration-150 flex justify-between items-center ${
                      isSelected
                        ? 'border-indigo-500 bg-indigo-50/50 shadow-xs ring-1 ring-indigo-500'
                        : 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50/80'
                    }`}
                  >
                    <div className="space-y-0.5 truncate pr-2">
                      <div className="flex items-center gap-2">
                        <span className={`font-semibold text-sm truncate ${isSelected ? 'text-indigo-950' : 'text-slate-800'}`}>
                          {bot.botName}
                        </span>
                        {isSelected && (
                          <span className="w-2 h-2 rounded-full bg-indigo-600 flex-shrink-0 animate-pulse" />
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono truncate">{bot.botId}</div>
                    </div>

                    {/* Quick Action Buttons (Rename & Delete) */}
                    <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => handleRenameBot(e, bot)}
                        title="Rename Chatbot"
                        className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-md transition-colors"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                      </button>

                      <button
                        onClick={(e) => handleDeleteBot(e, bot.botId, bot.botName)}
                        title="Delete Chatbot"
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-white rounded-md transition-colors"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Inner Information & Customization */}
        {selectedBotId && currentBot ? (
          <div className="md:col-span-8 space-y-6">
            
            {/* Main Configuration Card */}
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
              
              {/* Header Info */}
              <div className="px-6 py-4 bg-slate-50/50 border-b border-slate-200 flex justify-between items-center">
                <div>
                  <h2 className="text-base font-bold text-slate-900">{currentBot.botName}</h2>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">ID: {currentBot.botId}</p>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                  Active
                </span>
              </div>

              {/* Tabs */}
              <div className="flex border-b border-slate-200 bg-white">
                <button
                  type="button"
                  onClick={() => setActiveTab('general')}
                  className={`px-6 py-3 text-sm font-medium transition-all border-b-2 ${
                    activeTab === 'general'
                      ? 'border-indigo-600 text-indigo-600 font-semibold'
                      : 'border-transparent text-slate-500 hover:text-slate-700'
                  }`}
                >
                  General Settings
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('styling')}
                  className={`px-6 py-3 text-sm font-medium transition-all border-b-2 ${
                    activeTab === 'styling'
                      ? 'border-indigo-600 text-indigo-600 font-semibold'
                      : 'border-transparent text-slate-500 hover:text-slate-700'
                  }`}
                >
                  Styling (CSS)
                </button>
              </div>

              {/* Settings Form */}
              <form onSubmit={handleSave} className="p-6 space-y-5">
                {activeTab === 'general' ? (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">Bot Name</label>
                      <input
                        type="text"
                        value={botName}
                        onChange={(e) => setBotName(e.target.value)}
                        className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">Welcome Message</label>
                      <textarea
                        value={welcomeMessage}
                        onChange={(e) => setWelcomeMessage(e.target.value)}
                        rows={3}
                        className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">Claude System Prompt</label>
                      <textarea
                        value={systemPrompt}
                        onChange={(e) => setSystemPrompt(e.target.value)}
                        rows={4}
                        placeholder="Instructions for how your chatbot should converse..."
                        className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-slate-700 uppercase">Custom Widget CSS</label>
                    <textarea
                      value={customCss}
                      onChange={(e) => setCustomCss(e.target.value)}
                      rows={12}
                      className="w-full p-4 border border-slate-800 rounded-xl text-xs font-mono bg-slate-900 text-emerald-400 focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  </div>
                )}

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm rounded-lg transition-colors shadow-xs disabled:opacity-50"
                  >
                    {saving ? 'Saving...' : 'Save Configuration'}
                  </button>
                </div>
              </form>
            </div>

            {/* Embed Code Card */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
              <h3 className="text-sm font-bold text-slate-800">Embed Code</h3>
              <p className="text-xs text-slate-500">
                Copy and paste this snippet into the HTML of your website to embed <span className="font-semibold text-slate-700">{currentBot.botName}</span>:
              </p>

              <div className="bg-slate-900 text-emerald-400 p-3.5 rounded-xl font-mono text-xs break-all shadow-inner">
                <code>{embedScript}</code>
              </div>

              <button
                onClick={copyToClipboard}
                className="py-2 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium text-xs rounded-lg border border-slate-300 transition-colors"
              >
                {copied ? '✓ Copied to Clipboard!' : 'Copy Embed Code'}
              </button>
            </div>

          </div>
        ) : (
          <div className="md:col-span-8 bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-400">
            Select or create a chatbot to view configuration details.
          </div>
        )}
      </div>

      {/* Widget Preview Script */}
      {selectedBotId && <Script key={selectedBotId} src="/widget.js" data-bot-id={selectedBotId} strategy="lazyOnload" />}
    </div>
  );
}