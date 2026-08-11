'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Script from 'next/script';

export default function BotConfigPage() {
  const params = useParams();
  const botId = params.botId as string;
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<'general' | 'styling' | 'advanced'>('general');
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form States
  const [botName, setBotName] = useState('');
  const [welcomeMessage, setWelcomeMessage] = useState('');
  const [systemPrompt, setSystemPrompt] = useState('');

  // Common Visual Styling Options
  const [themeColor, setThemeColor] = useState('#4F46E5');
  const [textColor, setTextColor] = useState('#1E293B');
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [position, setPosition] = useState<'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'>('bottom-right');
  const [padding, setPadding] = useState('16');
  const [iconPadding, setIconPadding] = useState('12');
  const [customCss, setCustomCss] = useState('');

  // Advanced Settings Options
  const [apiKey, setApiKey] = useState('');
  const [rateLimit, setRateLimit] = useState('20');
  const [sessionTimeout, setSessionTimeout] = useState('30');
  const [botActive, setBotActive] = useState(true);

  const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';

  const fetchBotDetails = async () => {
    const token = localStorage.getItem('user_token');
    const res = await fetch(`/api/bot?botId=${botId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (res.status === 401) {
      router.push('/');
      return;
    }

    if (res.ok) {
      const data = await res.json();
      setBotName(data.botName || '');
      setWelcomeMessage(data.welcomeMessage || '');
      setSystemPrompt(data.systemPrompt || '');
      setThemeColor(data.themeColor || '#4F46E5');
      setTextColor(data.textColor || '#1E293B');
      setBgColor(data.bgColor || '#FFFFFF');
      setPosition(data.position || 'bottom-right');
      setPadding(data.padding || '16');
      setIconPadding(data.iconPadding || '12');
      setCustomCss(data.customCss || '');
      setApiKey(data.apiKey || '');
      setRateLimit(data.rateLimit || '20');
      setSessionTimeout(data.sessionTimeout || '30');
      setBotActive(data.botActive ?? true);
    }
  };

  useEffect(() => {
    if (botId) fetchBotDetails();
  }, [botId]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const token = localStorage.getItem('user_token');

    await fetch('/api/bot', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        botId,
        botName,
        welcomeMessage,
        systemPrompt,
        themeColor,
        textColor,
        bgColor,
        position,
        padding,
        iconPadding,
        customCss,
        apiKey,
        rateLimit,
        sessionTimeout,
        botActive,
      }),
    });

    setSaving(false);
    alert('Settings updated successfully!');
  };

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete "${botName}"?`)) return;
    const token = localStorage.getItem('user_token');

    await fetch(`/api/bot?botId=${botId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });

    router.push('/dashboard');
  };

  const embedScript = `<script src="${baseUrl}/widget.js" data-bot-id="${botId}" async></script>`;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Header Navigation */}
      <header className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center shadow-xs">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => router.push('/dashboard')}
            className="text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
          >
            ← Back to Projects
          </button>
          <span className="text-slate-300">|</span>
          <h1 className="text-base font-bold text-slate-800">{botName}</h1>
          <span className="text-xs font-mono text-slate-400">({botId})</span>
        </div>

        <button
          onClick={handleDelete}
          className="text-xs text-rose-600 hover:text-rose-700 font-medium border border-rose-200 px-3 py-1.5 rounded-lg hover:bg-rose-50 transition-colors"
        >
          Delete Project
        </button>
      </header>

      {/* Main Configuration Layout */}
      <div className="max-w-6xl w-full mx-auto p-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        
        {/* Left Form Settings */}
        <div className="md:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          
          {/* Navigation Tabs */}
          <div className="flex border-b border-slate-200 bg-slate-50/50">
            {(['general', 'styling', 'advanced'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider transition-all border-b-2 ${
                  activeTab === tab
                    ? 'border-indigo-600 text-indigo-600 bg-white'
                    : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
              >
                {tab === 'general' ? 'General' : tab === 'styling' ? 'Styling' : 'Advanced Settings'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSave} className="p-6 space-y-5">
            {/* General Tab */}
            {activeTab === 'general' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Project Name</label>
                  <input
                    type="text"
                    value={botName}
                    onChange={(e) => setBotName(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:border-indigo-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Welcome Message</label>
                  <textarea
                    value={welcomeMessage}
                    onChange={(e) => setWelcomeMessage(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">System Prompt</label>
                  <textarea
                    value={systemPrompt}
                    onChange={(e) => setSystemPrompt(e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            )}

            {/* Visual Styling Tab */}
            {activeTab === 'styling' && (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Primary Color</label>
                    <input
                      type="color"
                      value={themeColor}
                      onChange={(e) => setThemeColor(e.target.value)}
                      className="w-full h-10 p-1 border rounded-lg cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Text Color</label>
                    <input
                      type="color"
                      value={textColor}
                      onChange={(e) => setTextColor(e.target.value)}
                      className="w-full h-10 p-1 border rounded-lg cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">BG Color</label>
                    <input
                      type="color"
                      value={bgColor}
                      onChange={(e) => setBgColor(e.target.value)}
                      className="w-full h-10 p-1 border rounded-lg cursor-pointer"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Widget Position</label>
                  <select
                    value={position}
                    onChange={(e) => setPosition(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
                  >
                    <option value="bottom-right">Bottom Right</option>
                    <option value="bottom-left">Bottom Left</option>
                    <option value="top-right">Top Right</option>
                    <option value="top-left">Top Left</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Widget Padding (px)</label>
                    <input
                      type="number"
                      value={padding}
                      onChange={(e) => setPadding(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Icon Padding (px)</label>
                    <input
                      type="number"
                      value={iconPadding}
                      onChange={(e) => setIconPadding(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Custom CSS Override</label>
                  <textarea
                    value={customCss}
                    onChange={(e) => setCustomCss(e.target.value)}
                    rows={4}
                    placeholder="/* Enter custom CSS rules */"
                    className="w-full p-3 font-mono bg-slate-900 text-emerald-400 rounded-lg text-xs outline-none"
                  />
                </div>
              </div>
            )}

            {/* Advanced Settings Tab */}
            {activeTab === 'advanced' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-xs font-semibold text-slate-700 uppercase">Enable Chatbot</span>
                  <input
                    type="checkbox"
                    checked={botActive}
                    onChange={(e) => setBotActive(e.target.checked)}
                    className="w-4 h-4 text-indigo-600 rounded"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Custom API Key</label>
                  <input
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="sk-..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Rate Limit (req/min)</label>
                    <input
                      type="number"
                      value={rateLimit}
                      onChange={(e) => setRateLimit(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Session Timeout (min)</label>
                    <input
                      type="number"
                      value={sessionTimeout}
                      onChange={(e) => setSessionTimeout(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-lg transition-colors"
              >
                {saving ? 'Saving...' : 'Save Configuration'}
              </button>
            </div>
          </form>
        </div>

        {/* Right Embed Code & Live Info */}
        <div className="md:col-span-5 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-slate-800">Embed Code</h3>
            <p className="text-xs text-slate-500">Copy this code to embed this chatbot on your site:</p>
            <div className="bg-slate-900 text-emerald-400 p-3 rounded-xl font-mono text-xs break-all">
              <code>{embedScript}</code>
            </div>
            <button
              onClick={() => {
                navigator.clipboard.writeText(embedScript);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-lg transition-colors border border-slate-200"
            >
              {copied ? '✓ Copied' : 'Copy Embed Snippet'}
            </button>
          </div>
        </div>
      </div>

      {/* Render selected widget for live interactive preview */}
      <Script key={botId} src="/widget.js" data-bot-id={botId} strategy="lazyOnload" />
    </div>
  );
}