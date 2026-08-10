'use client';

import { useState, useEffect } from 'react';
import Script from 'next/script';

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<'general' | 'styling'>('general');
  const [botId] = useState('bot_ilfornino_123');
  const [botName, setBotName] = useState('');
  const [welcomeMessage, setWelcomeMessage] = useState('');
  const [systemPrompt, setSystemPrompt] = useState('');
  const [customCss, setCustomCss] = useState('');
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);

  const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';

  useEffect(() => {
    fetch(`/api/bot?botId=${botId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data) {
          setBotName(data.botName || 'ilFornino Assistant');
          setWelcomeMessage(data.welcomeMessage || 'Hello! Welcome to ilFornino.');
          setSystemPrompt(data.systemPrompt || 'You are a pizza oven expert.');
          setCustomCss(
            data.customCss ||
              `/* Custom Chatbot Widget CSS */\n#ilf-chat-trigger {\n  background-color: #D32F2F !important;\n}\n.ilf-chat-header {\n  background-color: #D32F2F !important;\n}\n.ilf-message.user {\n  background-color: #D32F2F !important;\n}`
          );
        }
      });
  }, [botId]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    await fetch('/api/bot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ botId, botName, welcomeMessage, systemPrompt, customCss }),
    });

    setSaving(false);
    alert('Chatbot configuration & CSS saved! Reloading live widget...');
    window.location.reload();
  };

  const embedScript = `<script src="${baseUrl}/widget.js" data-bot-id="${botId}" async></script>`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(embedScript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Navbar */}
      <header className="bg-white border-b border-gray-200 px-8 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-gray-800">ilFornino Chatbot Dashboard</h1>
        <a href="/" className="text-sm font-medium text-red-600 hover:text-red-700">
          Logout
        </a>
      </header>

      {/* Content */}
      <div className="max-w-6xl w-full mx-auto p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Left: Configuration Form with Tabs */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
          {/* Navigation Tabs */}
          <div className="flex border-b border-gray-200 bg-gray-50">
            <button
              type="button"
              onClick={() => setActiveTab('general')}
              className={`flex-1 py-3 text-sm font-semibold transition-colors border-b-2 ${
                activeTab === 'general'
                  ? 'border-red-600 text-red-600 bg-white'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              General Settings
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('styling')}
              className={`flex-1 py-3 text-sm font-semibold transition-colors border-b-2 ${
                activeTab === 'styling'
                  ? 'border-red-600 text-red-600 bg-white'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Styling (CSS)
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSave} className="p-6 space-y-5 flex-1 flex flex-col justify-between">
            {activeTab === 'general' ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                    Bot Name
                  </label>
                  <input
                    type="text"
                    value={botName}
                    onChange={(e) => setBotName(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm text-black focus:ring-2 focus:ring-red-500 outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                    Welcome Message
                  </label>
                  <textarea
                    value={welcomeMessage}
                    onChange={(e) => setWelcomeMessage(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm text-black h-20 focus:ring-2 focus:ring-red-500 outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                    Claude System Prompt (Instructions)
                  </label>
                  <textarea
                    value={systemPrompt}
                    onChange={(e) => setSystemPrompt(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm text-black h-28 focus:ring-2 focus:ring-red-500 outline-none"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="block text-xs font-semibold text-gray-700 uppercase">
                    Custom Widget CSS
                  </label>
                  <span className="text-xs text-gray-400">Override widget styles</span>
                </div>
                <textarea
                  value={customCss}
                  onChange={(e) => setCustomCss(e.target.value)}
                  placeholder="/* Add custom CSS rules here */"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-xs font-mono text-gray-900 bg-gray-900 text-green-400 h-64 focus:ring-2 focus:ring-red-500 outline-none"
                />
                <p className="text-xs text-gray-500">
                  Target classes: <code className="text-red-600">#ilf-chat-trigger</code>,{' '}
                  <code className="text-red-600">.ilf-chat-header</code>,{' '}
                  <code className="text-red-600">.ilf-message.user</code>,{' '}
                  <code className="text-red-600">.ilf-message.bot</code>
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors mt-4"
            >
              {saving ? 'Saving...' : 'Save & Publish Changes'}
            </button>
          </form>
        </div>

        {/* Right: Embed Code & Instructions */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-3">
            <h2 className="text-lg font-semibold text-gray-800">Embed Code</h2>
            <p className="text-sm text-gray-500">
              Copy and paste this script tag into the HTML or Script Manager of ilfornino.com:
            </p>

            <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-xs overflow-x-auto relative">
              <code>{embedScript}</code>
            </div>

            <button
              onClick={copyToClipboard}
              className="w-full py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium text-sm rounded-lg border border-gray-300 transition-colors"
            >
              {copied ? '✓ Copied to Clipboard!' : 'Copy Embed Code'}
            </button>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-md font-semibold text-gray-800 mb-2">Live CSS Preview</h3>
            <p className="text-sm text-gray-500">
              Any CSS saved in the Styling tab will instantly apply to the live chat widget at the
              bottom right corner!
            </p>
          </div>
        </div>
      </div>

      <Script src="/widget.js" data-bot-id={botId} strategy="lazyOnload" />
    </div>
  );
}