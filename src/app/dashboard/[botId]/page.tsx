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
  const [padding, setPadding] = useState('16');
  const [iconPadding, setIconPadding] = useState('12');
  const [customCss, setCustomCss] = useState('');

  // Advanced Tab
  const [apiKey, setApiKey] = useState('');
  const [rateLimit, setRateLimit] = useState('20');
  const [sessionTimeout, setSessionTimeout] = useState('30');
  const [botActive, setBotActive] = useState(true);
  const [aiEnabled, setAiEnabled] = useState(true);
  const [aiProvider, setAiProvider] = useState<'gemini' | 'claude' | 'openai'>('gemini');

  const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';

  const reloadLiveWidget = useCallback(() => {
    if (!botId) return;

    document.getElementById(`ilf-widget-container-${botId}`)?.remove();
    document.getElementById(`ilf-custom-style-${botId}`)?.remove();
    document.getElementById(`ilf-script-${botId}`)?.remove();

    const script = document.createElement('script');
    script.id = `ilf-script-${botId}`;
    script.src = `/widget.js`;
    script.setAttribute('data-bot-id', botId);
    script.async = true;
    document.body.appendChild(script);
  }, [botId]);

  const fetchBotDetails = useCallback(async () => {
    try {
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
        setQuickOptions(data.quickOptions || []);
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
        setAiEnabled(data.aiEnabled ?? true);
        setAiProvider(data.aiProvider || 'gemini');
      }
    } catch (error) {
      console.error('Failed to fetch bot details:', error);
    }
  }, [botId, router]);

  useEffect(() => {
    if (botId) {
      fetchBotDetails();
      reloadLiveWidget();
    }

    return () => {
      document.getElementById(`ilf-widget-container-${botId}`)?.remove();
      document.getElementById(`ilf-custom-style-${botId}`)?.remove();
      document.getElementById(`ilf-script-${botId}`)?.remove();
    };
  }, [botId, fetchBotDetails, reloadLiveWidget]);

  // Quick Option Handlers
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
    const token = localStorage.getItem('user_token');

    const res = await fetch('/api/bot', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        botId,
        botName,
        welcomeMessage,
        quickOptions,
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
        aiEnabled,
        aiProvider,
      }),
    });

    setSaving(false);

    if (res.ok) {
      reloadLiveWidget();
    }
  };

  const embedScript = `<script src="${baseUrl}/widget.js" data-bot-id="${botId}" async></script>`;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <header className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center shadow-xs">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => router.push('/dashboard')}
            className="text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
          >
            ← Back to Projects
          </button>
          <span className="text-slate-300">|</span>
          <h1 className="text-base font-bold text-slate-800">{botName || 'Chatbot Project'}</h1>
          <span className="text-xs font-mono text-slate-400">({botId})</span>
        </div>
      </header>

      <div className="max-w-6xl w-full mx-auto p-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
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
            {/* GENERAL TAB */}
            {activeTab === 'general' && (
              <div className="space-y-5">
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

                {/* Option Sets / Quick FAQs */}
                <div className="p-4 border border-slate-200 rounded-xl space-y-4 bg-slate-50/50">
                  <div className="flex justify-between items-center">
                    <div>
                      <label className="text-xs font-bold text-slate-800 uppercase block">Option Sets / Quick FAQs</label>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Input and send button remain disabled until the user selects "Something else" or custom option.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddQuickOption}
                      className="text-xs font-bold text-indigo-600 hover:text-indigo-800"
                    >
                      + Add Option
                    </button>
                  </div>

                  {quickOptions.length === 0 ? (
                    <p className="text-xs text-slate-400 italic">No option sets added yet. Click above to add FAQ buttons shown after welcome message.</p>
                  ) : (
                    <div className="space-y-3">
                      {quickOptions.map((opt, idx) => (
                        <div key={idx} className="p-3 bg-white border border-slate-200 rounded-lg space-y-2 relative">
                          <button
                            type="button"
                            onClick={() => handleRemoveQuickOption(idx)}
                            className="absolute top-2 right-2 text-slate-400 hover:text-rose-600 text-xs font-bold"
                          >
                            ✕
                          </button>
                          <div>
                            <input
                              type="text"
                              placeholder={idx === quickOptions.length - 1 ? "Option Label (e.g. Something else)" : "Button Label (e.g. What are your hours?)"}
                              value={opt.label}
                              onChange={(e) => handleQuickOptionChange(idx, 'label', e.target.value)}
                              className="w-full px-2 py-1.5 border border-slate-200 rounded text-xs outline-none focus:border-indigo-500 font-medium"
                            />
                          </div>
                          <div>
                            <textarea
                              rows={2}
                              placeholder={idx === quickOptions.length - 1 ? "Automated Response (e.g. Please type your message below...)" : "Automated Answer (e.g. We are open Mon-Fri 9am to 5pm)"}
                              value={opt.answer}
                              onChange={(e) => handleQuickOptionChange(idx, 'answer', e.target.value)}
                              className="w-full px-2 py-1.5 border border-slate-200 rounded text-xs outline-none focus:border-indigo-500"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* STYLING TAB */}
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
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none bg-white"
                  >
                    <option value="bottom-right">Bottom Right</option>
                    <option value="bottom-left">Bottom Left</option>
                    <option value="top-right">Top Right</option>
                    <option value="top-left">Top Left</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                      Chat Body Padding ({padding}px)
                    </label>
                    <input
                      type="range"
                      min="8"
                      max="32"
                      value={padding}
                      onChange={(e) => setPadding(e.target.value)}
                      className="w-full accent-indigo-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                      Icon Padding ({iconPadding}px)
                    </label>
                    <input
                      type="range"
                      min="8"
                      max="24"
                      value={iconPadding}
                      onChange={(e) => setIconPadding(e.target.value)}
                      className="w-full accent-indigo-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Custom CSS Override</label>
                  <textarea
                    value={customCss}
                    onChange={(e) => setCustomCss(e.target.value)}
                    rows={5}
                    placeholder="/* Enter custom CSS rules here */"
                    className="w-full p-3 border border-slate-800 rounded-xl text-xs font-mono bg-slate-900 text-emerald-400 outline-none"
                  />
                </div>
              </div>
            )}

            {/* ADVANCED SETTINGS TAB */}
            {activeTab === 'advanced' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-xs font-semibold text-slate-700 uppercase">Enable Chatbot</span>
                  <input
                    type="checkbox"
                    checked={botActive}
                    onChange={(e) => setBotActive(e.target.checked)}
                    className="w-4 h-4 text-indigo-600 rounded"
                  />
                </div>

                <div className="p-4 border border-slate-200 rounded-xl space-y-4 bg-slate-50/50">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 uppercase">AI Responses</span>
                    <input
                      type="checkbox"
                      checked={aiEnabled}
                      onChange={(e) => setAiEnabled(e.target.checked)}
                      className="w-4 h-4 text-indigo-600 rounded"
                    />
                  </div>

                  {aiEnabled && (
                    <div className="space-y-3 pt-2">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">AI Provider</label>
                        <select
                          value={aiProvider}
                          onChange={(e) => setAiProvider(e.target.value as any)}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none bg-white"
                        >
                          <option value="gemini">Google Gemini AI</option>
                          <option value="claude">Anthropic Claude AI</option>
                          <option value="openai">OpenAI (GPT-4o)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">API Key</label>
                        <input
                          type="password"
                          value={apiKey}
                          onChange={(e) => setApiKey(e.target.value)}
                          placeholder="Paste API Key here..."
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none bg-white"
                        />
                      </div>
                    </div>
                  )}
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

        {/* Embed Code Panel */}
        <div className="md:col-span-5 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-slate-800">Embed Code</h3>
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
    </div>
  );
}