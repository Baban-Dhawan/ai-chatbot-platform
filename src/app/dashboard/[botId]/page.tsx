'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';

interface QuickOption {
  label: string;
  answer: string;
}

export default function BotConfigPage() {
  const params = useParams();
  const botId = params.botId as string;
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<'general' | 'styling' | 'advanced'>('general');
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);

  // General Tab
  const [botName, setBotName] = useState('');
  const [welcomeMessage, setWelcomeMessage] = useState('');
  const [quickOptions, setQuickOptions] = useState<QuickOption[]>([]);

  // Styling Tab
  const [themeColor, setThemeColor] = useState('#4F46E5');
  const [textColor, setTextColor] = useState('#1E293B');
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [position, setPosition] = useState<'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'>('bottom-right');

  // Advanced Tab
  const [botActive, setBotActive] = useState(true);
  const [aiEnabled, setAiEnabled] = useState(true);
  const [aiProvider, setAiProvider] = useState<'gemini' | 'claude' | 'openai'>('gemini');
  const [apiKey, setApiKey] = useState('');

  const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';

  const fetchBotDetails = useCallback(async () => {
    try {
      const res = await fetch(`/api/bot?botId=${botId}`);
      if (res.ok) {
        const data = await res.json();
        setBotName(data.botName || '');
        setWelcomeMessage(data.welcomeMessage || '');
        setQuickOptions(data.quickOptions || []);
        setThemeColor(data.themeColor || '#4F46E5');
        setTextColor(data.textColor || '#1E293B');
        setBgColor(data.bgColor || '#FFFFFF');
        setPosition(data.position || 'bottom-right');
        setBotActive(data.botActive ?? true);
        setAiEnabled(data.aiEnabled ?? true);
        setAiProvider(data.aiProvider || 'gemini');
        setApiKey(data.apiKey || '');
      }
    } catch (error) {
      console.error('Failed to fetch bot details:', error);
    }
  }, [botId]);

  useEffect(() => {
    if (botId) fetchBotDetails();
  }, [botId, fetchBotDetails]);

  const handleAddQuickOption = () => {
    setQuickOptions([...quickOptions, { label: '', answer: '' }]);
  };

  const handleQuickOptionChange = (index: number, field: 'label' | 'answer', value: string) => {
    const updated = [...quickOptions];
    updated[index][field] = value;
    setQuickOptions(updated);
  };

  const handleRemoveQuickOption = (index: number) => {
    setQuickOptions(quickOptions.filter((_, i) => i !== index));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    await fetch('/api/bot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        botId,
        botName,
        welcomeMessage,
        quickOptions,
        themeColor,
        textColor,
        bgColor,
        position,
        botActive,
        aiEnabled,
        aiProvider,
        apiKey,
      }),
    });

    setSaving(false);
  };

  const embedScript = `<script src="${baseUrl}/widget.js" data-bot-id="${botId}" async></script>`;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <header className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center shadow-xs">
        <div className="flex items-center space-x-4">
          <button onClick={() => router.push('/dashboard')} className="text-xs font-semibold text-slate-500 hover:text-slate-800">
            ← Back to Projects
          </button>
          <span className="text-slate-300">|</span>
          <h1 className="text-base font-bold text-slate-800">{botName || 'Chatbot Project'}</h1>
        </div>
      </header>

      <div className="max-w-6xl w-full mx-auto p-8 grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-7 bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="flex border-b border-slate-200 bg-slate-50">
            {(['general', 'styling', 'advanced'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-3 text-xs font-bold uppercase ${
                  activeTab === tab ? 'border-b-2 border-indigo-600 text-indigo-600 bg-white' : 'text-slate-500'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <form onSubmit={handleSave} className="p-6 space-y-5">
            {activeTab === 'general' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase mb-1">Project Name</label>
                  <input
                    type="text"
                    value={botName}
                    onChange={(e) => setBotName(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase mb-1">Welcome Message</label>
                  <textarea
                    value={welcomeMessage}
                    onChange={(e) => setWelcomeMessage(e.target.value)}
                    rows={2}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>

                {/* Option Sets / Quick FAQs */}
                <div className="pt-2">
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-xs font-bold uppercase">Quick FAQs / Option Sets</label>
                    <button type="button" onClick={handleAddQuickOption} className="text-xs font-bold text-indigo-600">
                      + Add Option
                    </button>
                  </div>

                  <div className="space-y-3">
                    {quickOptions.map((opt, idx) => (
                      <div key={idx} className="p-3 bg-slate-50 border rounded-lg relative space-y-2">
                        <button
                          type="button"
                          onClick={() => handleRemoveQuickOption(idx)}
                          className="absolute top-2 right-2 text-slate-400 hover:text-rose-600 text-xs font-bold"
                        >
                          ✕
                        </button>
                        <input
                          type="text"
                          placeholder="Question / Label"
                          value={opt.label}
                          onChange={(e) => handleQuickOptionChange(idx, 'label', e.target.value)}
                          className="w-full px-2 py-1.5 border rounded text-xs"
                        />
                        <textarea
                          rows={2}
                          placeholder="Automated Answer"
                          value={opt.answer}
                          onChange={(e) => handleQuickOptionChange(idx, 'answer', e.target.value)}
                          className="w-full px-2 py-1.5 border rounded text-xs"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'styling' && (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase mb-1">Theme Color</label>
                    <input type="color" value={themeColor} onChange={(e) => setThemeColor(e.target.value)} className="w-full h-10 border rounded cursor-pointer" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase mb-1">Text Color</label>
                    <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} className="w-full h-10 border rounded cursor-pointer" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase mb-1">BG Color</label>
                    <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-full h-10 border rounded cursor-pointer" />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'advanced' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded border">
                  <span className="text-xs font-semibold uppercase">Enable Chatbot</span>
                  <input type="checkbox" checked={botActive} onChange={(e) => setBotActive(e.target.checked)} className="w-4 h-4" />
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded border">
                  <span className="text-xs font-semibold uppercase">AI Responses</span>
                  <input type="checkbox" checked={aiEnabled} onChange={(e) => setAiEnabled(e.target.checked)} className="w-4 h-4" />
                </div>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button type="submit" disabled={saving} className="px-6 py-2 bg-indigo-600 text-white font-semibold text-xs rounded-lg">
                {saving ? 'Saving...' : 'Save Configuration'}
              </button>
            </div>
          </form>
        </div>

        <div className="md:col-span-5 bg-white p-6 rounded-2xl border space-y-3">
          <h3 className="text-sm font-bold">Embed Code</h3>
          <div className="bg-slate-900 text-emerald-400 p-3 rounded-xl font-mono text-xs break-all">
            <code>{embedScript}</code>
          </div>
          <button
            onClick={() => {
              navigator.clipboard.writeText(embedScript);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
            className="w-full py-2 bg-slate-100 text-slate-700 font-semibold text-xs rounded-lg border"
          >
            {copied ? '✓ Copied' : 'Copy Embed Code'}
          </button>
        </div>
      </div>
    </div>
  );
}