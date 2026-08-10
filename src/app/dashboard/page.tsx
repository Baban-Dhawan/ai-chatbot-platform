'use client';

import { useState, useEffect } from 'react';
import Script from 'next/script';

export default function DashboardPage() {
  const [botId] = useState('bot_ilfornino_123');
  const [botName, setBotName] = useState('');
  const [primaryColor, setPrimaryColor] = useState('#D32F2F');
  const [welcomeMessage, setWelcomeMessage] = useState('');
  const [systemPrompt, setSystemPrompt] = useState('');
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);

  const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';

  useEffect(() => {
    fetch(`/api/bot?botId=${botId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data) {
          setBotName(data.botName || 'ilFornino Assistant');
          setPrimaryColor(data.primaryColor || '#D32F2F');
          setWelcomeMessage(data.welcomeMessage || 'Hello! Welcome to ilFornino.');
          setSystemPrompt(data.systemPrompt || 'You are a pizza oven expert.');
        }
      });
  }, [botId]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    await fetch('/api/bot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ botId, botName, primaryColor, welcomeMessage, systemPrompt }),
    });

    setSaving(false);
    alert('Chatbot configuration saved! Reloading widget...');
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
        <a href="/" className="text-sm font-medium text-red-600 hover:text-red-700">Logout</a>
      </header>

      {/* Content */}
      <div className="max-w-6xl w-full mx-auto p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Left: Configuration Form */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-6">
          <h2 className="text-lg font-semibold text-gray-800">Configure Chatbot</h2>

          <form onSubmit={handleSave} className="space-y-4">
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
              <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Primary Color</label>
              <div className="flex gap-3 items-center">
                <input
                  type="color"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="w-10 h-10 border-0 rounded cursor-pointer"
                />
                <span className="text-sm font-mono text-gray-600">{primaryColor}</span>
              </div>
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
              <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Claude System Prompt (Instructions)</label>
              <textarea
                value={systemPrompt}
                onChange={(e) => setSystemPrompt(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm text-black h-24"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors"
            >
              {saving ? 'Saving...' : 'Save & Publish Changes'}
            </button>
          </form>
        </div>

        {/* Right: Embed Code & Preview */}
        <div className="space-y-6">
          {/* Embed Script Snippet */}
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-3">
            <h2 className="text-lg font-semibold text-gray-800">Embed Code</h2>
            <p className="text-sm text-gray-500">Copy and paste this script tag into the HTML or Script Manager of ilfornino.com:</p>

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
            <h3 className="text-md font-semibold text-gray-800 mb-2">Live Testing</h3>
            <p className="text-sm text-gray-500">The chat widget active on this page uses your live settings.</p>
          </div>
        </div>
      </div>

      {/* Embed the script locally for instant testing */}
      <Script src="/widget.js" data-bot-id={botId} strategy="lazyOnload" />
    </div>
  );
}