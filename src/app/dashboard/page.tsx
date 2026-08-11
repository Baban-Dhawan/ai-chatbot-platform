'use client';

import { useState, useEffect } from 'react';
import Script from 'next/script';

interface BotConfig {
  botId: string;
  botName: string;
  welcomeMessage: string;
  systemPrompt: string;
  
  // Visual Styles
  primaryColor: string;
  headerTextColor: string;
  iconColor: string;
  positionHorizontal: 'right' | 'left';
  positionVertical: 'bottom' | 'center' | 'top';
  chatPadding: number;
  triggerPadding: number;
  customCss: string;

  // Advanced Settings
  apiKey?: string;
  autoOpen?: boolean;
  enableSound?: boolean;
  allowedDomains?: string;
}

export default function DashboardPage() {
  const [bots, setBots] = useState<BotConfig[]>([]);
  const [selectedBotId, setSelectedBotId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'general' | 'styling' | 'advanced'>('general');

  // Form States
  const [botName, setBotName] = useState('');
  const [welcomeMessage, setWelcomeMessage] = useState('');
  const [systemPrompt, setSystemPrompt] = useState('');

  // Styling States
  const [primaryColor, setPrimaryColor] = useState('#4F46E5');
  const [headerTextColor, setHeaderTextColor] = useState('#FFFFFF');
  const [iconColor, setIconColor] = useState('#FFFFFF');
  const [positionHorizontal, setPositionHorizontal] = useState<'right' | 'left'>('right');
  const [positionVertical, setPositionVertical] = useState<'bottom' | 'center' | 'top'>('bottom');
  const [chatPadding, setChatPadding] = useState(16);
  const [triggerPadding, setTriggerPadding] = useState(12);
  const [customCss, setCustomCss] = useState('');

  // Advanced States
  const [apiKey, setApiKey] = useState('');
  const [autoOpen, setAutoOpen] = useState(false);
  const [enableSound, setEnableSound] = useState(true);
  const [allowedDomains, setAllowedDomains] = useState('');

  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isReadOnly, setIsReadOnly] = useState(false);

  const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';

  // Security Check: Lock editing on public Vercel deployment URL
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const hostname = window.location.hostname;
      if (hostname.includes('vercel.app') || hostname.includes('ai-chatbot-platform-gilt')) {
        setIsReadOnly(true);
      }
    }
  }, []);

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
      setBotName(current.botName || '');
      setWelcomeMessage(current.welcomeMessage || '');
      setSystemPrompt(current.systemPrompt || '');

      setPrimaryColor(current.primaryColor || '#4F46E5');
      setHeaderTextColor(current.headerTextColor || '#FFFFFF');
      setIconColor(current.iconColor || '#FFFFFF');
      setPositionHorizontal(current.positionHorizontal || 'right');
      setPositionVertical(current.positionVertical || 'bottom');
      setChatPadding(current.chatPadding ?? 16);
      setTriggerPadding(current.triggerPadding ?? 12);
      setCustomCss(current.customCss || '');

      setApiKey(current.apiKey || '');
      setAutoOpen(current.autoOpen || false);
      setEnableSound(current.enableSound ?? true);
      setAllowedDomains(current.allowedDomains || '');
    }
  }, [selectedBotId, bots]);

  const handleCreateNewBot = async () => {
    if (isReadOnly) return alert('Editing is disabled in preview mode.');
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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) return alert('Editing is disabled in live preview deployment.');

    setSaving(true);
    await fetch('/api/bot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        botId: selectedBotId,
        botName,
        welcomeMessage,
        systemPrompt,
        primaryColor,
        headerTextColor,
        iconColor,
        positionHorizontal,
        positionVertical,
        chatPadding,
        triggerPadding,
        customCss,
        apiKey,
        autoOpen,
        enableSound,
        allowedDomains,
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
      {/* Top Security Banner for Read-Only Deployments */}
      {isReadOnly && (
        <div className="bg-amber-500 text-slate-950 px-4 py-2 text-xs font-semibold text-center flex justify-center items-center gap-2 shadow-xs">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m0 0v2m0-2h2m-2 0H10m11 0a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>Security Notice: Preview Environment (Read-Only Mode Enabled). Changes cannot be saved here.</span>
        </div>
      )}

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

      {/* Main Content */}
      <div className="max-w-7xl w-full mx-auto p-6 md:p-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        
        {/* Left Sidebar: Bot List */}
        <div className="md:col-span-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Your Chatbots</h2>
            <button
              onClick={handleCreateNewBot}
              disabled={isReadOnly}
              className="inline-flex items-center gap-1 text-xs bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-3 py-1.5 rounded-lg font-medium transition-colors shadow-xs"
            >
              + Create Bot
            </button>
          </div>

          <div className="space-y-2.5">
            {bots.map((bot) => {
              const isSelected = selectedBotId === bot.botId;
              return (
                <div
                  key={bot.botId}
                  onClick={() => setSelectedBotId(bot.botId)}
                  className={`cursor-pointer p-3.5 rounded-xl border transition-all flex justify-between items-center ${
                    isSelected
                      ? 'border-indigo-500 bg-indigo-50/50 shadow-xs ring-1 ring-indigo-500'
                      : 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50/80'
                  }`}
                >
                  <div className="space-y-0.5 truncate">
                    <div className="flex items-center gap-2">
                      <span className={`font-semibold text-sm truncate ${isSelected ? 'text-indigo-950' : 'text-slate-800'}`}>
                        {bot.botName}
                      </span>
                      {isSelected && <span className="w-2 h-2 rounded-full bg-indigo-600 flex-shrink-0 animate-pulse" />}
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono truncate">{bot.botId}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Center: Detail Configuration Tabs */}
        {selectedBotId && currentBot ? (
          <div className="md:col-span-8 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
              
              {/* Header Info */}
              <div className="px-6 py-4 bg-slate-50/50 border-b border-slate-200 flex justify-between items-center">
                <div>
                  <h2 className="text-base font-bold text-slate-900">{currentBot.botName}</h2>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">ID: {currentBot.botId}</p>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                  Active Widget
                </span>
              </div>

              {/* Navigation Tabs */}
              <div className="flex border-b border-slate-200 bg-white">
                <button
                  type="button"
                  onClick={() => setActiveTab('general')}
                  className={`px-6 py-3 text-sm font-medium border-b-2 ${
                    activeTab === 'general' ? 'border-indigo-600 text-indigo-600 font-semibold' : 'border-transparent text-slate-500'
                  }`}
                >
                  General Settings
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('styling')}
                  className={`px-6 py-3 text-sm font-medium border-b-2 ${
                    activeTab === 'styling' ? 'border-indigo-600 text-indigo-600 font-semibold' : 'border-transparent text-slate-500'
                  }`}
                >
                  Styling & Layout
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('advanced')}
                  className={`px-6 py-3 text-sm font-medium border-b-2 ${
                    activeTab === 'advanced' ? 'border-indigo-600 text-indigo-600 font-semibold' : 'border-transparent text-slate-500'
                  }`}
                >
                  Advanced Settings
                </button>
              </div>

              {/* Settings Form */}
              <form onSubmit={handleSave} className="p-6 space-y-5">
                
                {/* 1. General Tab */}
                {activeTab === 'general' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">Bot Name</label>
                      <input
                        type="text"
                        disabled={isReadOnly}
                        value={botName}
                        onChange={(e) => setBotName(e.target.value)}
                        className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm disabled:bg-slate-100"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">Welcome Message</label>
                      <textarea
                        disabled={isReadOnly}
                        value={welcomeMessage}
                        onChange={(e) => setWelcomeMessage(e.target.value)}
                        rows={3}
                        className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm disabled:bg-slate-100"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">Claude System Prompt</label>
                      <textarea
                        disabled={isReadOnly}
                        value={systemPrompt}
                        onChange={(e) => setSystemPrompt(e.target.value)}
                        rows={4}
                        className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm disabled:bg-slate-100"
                      />
                    </div>
                  </div>
                )}

                {/* 2. Styling Tab */}
                {activeTab === 'styling' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">Primary Theme Color</label>
                        <div className="flex gap-2 items-center">
                          <input
                            type="color"
                            disabled={isReadOnly}
                            value={primaryColor}
                            onChange={(e) => setPrimaryColor(e.target.value)}
                            className="h-9 w-12 border border-slate-300 rounded cursor-pointer"
                          />
                          <input
                            type="text"
                            disabled={isReadOnly}
                            value={primaryColor}
                            onChange={(e) => setPrimaryColor(e.target.value)}
                            className="w-full px-3 py-1.5 border border-slate-300 rounded text-xs font-mono"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">Header Text Color</label>
                        <div className="flex gap-2 items-center">
                          <input
                            type="color"
                            disabled={isReadOnly}
                            value={headerTextColor}
                            onChange={(e) => setHeaderTextColor(e.target.value)}
                            className="h-9 w-12 border border-slate-300 rounded cursor-pointer"
                          />
                          <input
                            type="text"
                            disabled={isReadOnly}
                            value={headerTextColor}
                            onChange={(e) => setHeaderTextColor(e.target.value)}
                            className="w-full px-3 py-1.5 border border-slate-300 rounded text-xs font-mono"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">Trigger Icon Color</label>
                        <div className="flex gap-2 items-center">
                          <input
                            type="color"
                            disabled={isReadOnly}
                            value={iconColor}
                            onChange={(e) => setIconColor(e.target.value)}
                            className="h-9 w-12 border border-slate-300 rounded cursor-pointer"
                          />
                          <input
                            type="text"
                            disabled={isReadOnly}
                            value={iconColor}
                            onChange={(e) => setIconColor(e.target.value)}
                            className="w-full px-3 py-1.5 border border-slate-300 rounded text-xs font-mono"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">Horizontal Position</label>
                        <select
                          disabled={isReadOnly}
                          value={positionHorizontal}
                          onChange={(e: any) => setPositionHorizontal(e.target.value)}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                        >
                          <option value="right">Right</option>
                          <option value="left">Left</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">Vertical Position</label>
                        <select
                          disabled={isReadOnly}
                          value={positionVertical}
                          onChange={(e: any) => setPositionVertical(e.target.value)}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                        >
                          <option value="bottom">Bottom</option>
                          <option value="center">Center</option>
                          <option value="top">Top</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">Chat Body Padding ({chatPadding}px)</label>
                        <input
                          type="range"
                          min="8"
                          max="32"
                          disabled={isReadOnly}
                          value={chatPadding}
                          onChange={(e) => setChatPadding(Number(e.target.value))}
                          className="w-full accent-indigo-600"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">Trigger Icon Padding ({triggerPadding}px)</label>
                        <input
                          type="range"
                          min="8"
                          max="24"
                          disabled={isReadOnly}
                          value={triggerPadding}
                          onChange={(e) => setTriggerPadding(Number(e.target.value))}
                          className="w-full accent-indigo-600"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">Custom Override CSS</label>
                      <textarea
                        disabled={isReadOnly}
                        value={customCss}
                        onChange={(e) => setCustomCss(e.target.value)}
                        rows={6}
                        placeholder="/* Enter additional custom CSS here */"
                        className="w-full p-3 border border-slate-800 rounded-xl text-xs font-mono bg-slate-900 text-emerald-400"
                      />
                    </div>
                  </div>
                )}

                {/* 3. Advanced Settings Tab */}
                {activeTab === 'advanced' && (
                  <div className="space-y-5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">Custom Anthropic API Key</label>
                      <input
                        type="password"
                        disabled={isReadOnly}
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                        placeholder="sk-ant-api03-..."
                        className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm font-mono"
                      />
                      <p className="text-[11px] text-slate-400 mt-1">Leave empty to use global environment API Key.</p>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">Allowed Domains (Security)</label>
                      <input
                        type="text"
                        disabled={isReadOnly}
                        value={allowedDomains}
                        onChange={(e) => setAllowedDomains(e.target.value)}
                        placeholder="example.com, mywebsite.org"
                        className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
                      />
                    </div>

                    <div className="space-y-3 pt-2">
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          disabled={isReadOnly}
                          checked={autoOpen}
                          onChange={(e) => setAutoOpen(e.target.checked)}
                          className="w-4 h-4 rounded text-indigo-600"
                        />
                        <span className="text-sm font-medium text-slate-700">Auto-open chat window on page load</span>
                      </label>

                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          disabled={isReadOnly}
                          checked={enableSound}
                          onChange={(e) => setEnableSound(e.target.checked)}
                          className="w-4 h-4 rounded text-indigo-600"
                        />
                        <span className="text-sm font-medium text-slate-700">Enable sound effects for incoming messages</span>
                      </label>
                    </div>
                  </div>
                )}

                {!isReadOnly && (
                  <div className="pt-4 flex justify-end">
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm rounded-lg transition-colors shadow-xs disabled:opacity-50"
                    >
                      {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                )}
              </form>
            </div>

            {/* Embed Code Section */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
              <h3 className="text-sm font-bold text-slate-800">Embed Code</h3>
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
        ) : null}
      </div>

      {/* Render Active Chatbot Live Preview */}
      {selectedBotId && <Script key={selectedBotId} src="/widget.js" data-bot-id={selectedBotId} strategy="lazyOnload" />}
    </div>
  );
}