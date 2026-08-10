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

  // Load all bots on mount
  const fetchBots = async () => {
    const res = await fetch('/api/bot');
    const data = await res.json();
    if (data.bots && data.bots.length > 0) {
      setBots(data.bots);
      if (!selectedBotId) {
        setSelectedBotId(data.bots[0].botId);
      }
    }
  };

  useEffect(() => {
    fetchBots();
  }, []);

  // Update form fields when selected bot changes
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

  // Create new bot
  const handleCreateNewBot = async () => {
    const name = prompt('Enter a name for your new chatbot:');
    if (!name) return;

    const res = await fetch('/api/bot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        botName: name,
        welcomeMessage: `Hello! Welcome to ${name}.`,
      }),
    });

    const data = await res.json();
    if (data.success) {
      await fetchBots();
      setSelectedBotId(data.bot.botId);
    }
  };

  // Save current bot changes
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
    alert('Chatbot saved successfully!');
  };

  const embedScript = `<script src="${baseUrl}/widget.js" data-bot-id="${selectedBotId}" async></script>`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(embedScript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Navbar */}
      <header className="bg-white border-b border-gray-200 px-8 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-gray-800">ilFornino Chatbot Manager</h1>
        <a href="/" className="text-sm font-medium text-red-600 hover:text-red-700">
          Logout
        </a>
      </header>

      {/* Main Container */}
      <div className="max-w-7xl w-full mx-auto p-8 grid grid-cols-1 md:grid-cols-12 gap-8">
        
        {/* Left Sidebar: Bot Selector */}
        <div className="md:col-span-3 bg-white p-4 rounded-xl border border-gray-200 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xs font-semibold text-gray-500 uppercase">Your Chatbots</h2>
            <button
              onClick={handleCreateNewBot}
              className="text-xs bg-red-600 text-white px-2.5 py-1 rounded font-medium hover:bg-red-700"
            >
              + Create Bot
            </button>
          </div>

          <div className="space-y-2">
            {bots.map((bot) => (
              <button
                key={bot.botId}
                onClick={() => setSelectedBotId(bot.botId)}
                className={`w-full text-left p-3 rounded-lg border text-sm transition-colors ${
                  selectedBotId === bot.botId
                    ? 'border-red-600 bg-red-50 font-semibold text-red-900'
                    : 'border-gray-200 hover:bg-gray-50 text-gray-700'
                }`}
              >
                <div>{bot.botName}</div>
                <div className="text-xs text-gray-400 font-mono mt-0.5">{bot.botId}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Center: Bot Config Form */}
        <div className="md:col-span-5 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
          <div className="flex border-b border-gray-200 bg-gray-50">
            <button
              type="button"
              onClick={() => setActiveTab('general')}
              className={`flex-1 py-3 text-sm font-semibold border-b-2 ${
                activeTab === 'general'
                  ? 'border-red-600 text-red-600 bg-white'
                  : 'border-transparent text-gray-500'
              }`}
            >
              General Settings
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('styling')}
              className={`flex-1 py-3 text-sm font-semibold border-b-2 ${
                activeTab === 'styling'
                  ? 'border-red-600 text-red-600 bg-white'
                  : 'border-transparent text-gray-500'
              }`}
            >
              Styling (CSS)
            </button>
          </div>

          <form onSubmit={handleSave} className="p-6 space-y-4 flex-1 flex flex-col justify-between">
            {activeTab === 'general' ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Bot Name</label>
                  <input
                    type="text"
                    value={botName}
                    onChange={(e) => setBotName(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm text-black"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Welcome Message</label>
                  <textarea
                    value={welcomeMessage}
                    onChange={(e) => setWelcomeMessage(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm text-black h-20"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Claude System Prompt</label>
                  <textarea
                    value={systemPrompt}
                    onChange={(e) => setSystemPrompt(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm text-black h-24"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-gray-700 uppercase">Custom Widget CSS</label>
                <textarea
                  value={customCss}
                  onChange={(e) => setCustomCss(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-xs font-mono bg-gray-900 text-green-400 h-64"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors mt-4"
            >
              {saving ? 'Saving...' : 'Save Bot Configuration'}
            </button>
          </form>
        </div>

        {/* Right: Embed Code & Preview */}
        <div className="md:col-span-4 space-y-6">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-3">
            <h2 className="text-lg font-semibold text-gray-800">Embed Code</h2>
            <p className="text-xs text-gray-500">
              Embed script tag for <span className="font-semibold text-gray-800">{botName}</span>:
            </p>

            <div className="bg-gray-900 text-green-400 p-3 rounded-lg font-mono text-xs break-all">
              <code>{embedScript}</code>
            </div>

            <button
              onClick={copyToClipboard}
              className="w-full py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium text-sm rounded-lg border border-gray-300 transition-colors"
            >
              {copied ? '✓ Copied to Clipboard!' : 'Copy Embed Code'}
            </button>
          </div>
        </div>
      </div>

      {/* Render selected widget for live preview */}
      {selectedBotId && <Script key={selectedBotId} src="/widget.js" data-bot-id={selectedBotId} strategy="lazyOnload" />}
    </div>
  );
}