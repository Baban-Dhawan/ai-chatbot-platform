'use client';

import { useState, useEffect, useCallback, useRef, use } from 'react';
import Link from 'next/link';
import { Eye, EyeOff, Copy, Check, Upload, Loader2 } from 'lucide-react';

interface QuickOption {
  label: string;
  answer: string;
}

type TabKey = 'general' | 'ai' | 'appearance' | 'quickOptions' | 'leadCapture' | 'help' | 'analytics';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'general', label: 'General' },
  { key: 'ai', label: 'AI Integration' },
  { key: 'appearance', label: 'Appearance' },
  { key: 'quickOptions', label: 'Quick Options' },
  { key: 'leadCapture', label: 'Lead Capture' },
  { key: 'help', label: 'Help' },
  { key: 'analytics', label: 'Analytics' },
];

export default function BotConfigPage({ params }: { params: Promise<{ botId: string }> }) {
  const { botId } = use(params);
  const [activeTab, setActiveTab] = useState<TabKey>('general');

  // Bot Settings State
  const [botName, setBotName] = useState('Chat Assistant');
  const [welcomeMessage, setWelcomeMessage] = useState('Hello! How can I help you?');
  const [themeColor, setThemeColor] = useState('#4F46E5');
  const [textColor, setTextColor] = useState('#1E293B');
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [position, setPosition] = useState('bottom-right');
  const [padding, setPadding] = useState('16');
  const [iconPadding, setIconPadding] = useState('12');
  const [customCss, setCustomCss] = useState('');
  const [botActive, setBotActive] = useState(true);

  // Branding
  const [logoUrl, setLogoUrl] = useState('');
  const [faviconUrl, setFaviconUrl] = useState('');
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingFavicon, setUploadingFavicon] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const faviconInputRef = useRef<HTMLInputElement>(null);

  // Pre-chat identity capture
  const [preChatFormEnabled, setPreChatFormEnabled] = useState(false);

  // AI Settings State
  const [aiEnabled, setAiEnabled] = useState(true);
  const [aiProvider, setAiProvider] = useState('gemini');
  const [apiKey, setApiKey] = useState('');
  const [systemPrompt, setSystemPrompt] = useState('You are a helpful customer support assistant. Answer concisely and politely.');

  // Quick Options State
  const [quickOptions, setQuickOptions] = useState<QuickOption[]>([]);
  const [optLabel, setOptLabel] = useState('');
  const [optAnswer, setOptAnswer] = useState('');

  // Lead Capture State
  const [leadCaptureEnabled, setLeadCaptureEnabled] = useState(false);
  const [leadCapturePrompt, setLeadCapturePrompt] = useState(
    "Want us to follow up? Leave your details and we'll get back to you."
  );
  const [leadCaptureTriggerCount, setLeadCaptureTriggerCount] = useState('0');
  const [notificationEmail, setNotificationEmail] = useState('');

  // UI State
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState('');
  const [copied, setCopied] = useState(false);

  // API Key Reveal & Copy State
  const [keyRevealed, setKeyRevealed] = useState(false);
  const [keyCopied, setKeyCopied] = useState(false);

  const getMaskedKey = (key: string) => {
    if (!key) return '';
    if (key.length <= 8) return '•'.repeat(key.length);
    return `${key.slice(0, 4)}${'•'.repeat(16)}${key.slice(-4)}`;
  };

  const handleCopyApiKey = async () => {
    if (!apiKey) return;
    try {
      await navigator.clipboard.writeText(apiKey);
      setKeyCopied(true);
      setTimeout(() => setKeyCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy key:', err);
    }
  };

  // 1. Load Bot Data
  useEffect(() => {
    async function loadBotData() {
      try {
        const res = await fetch(`/api/admin/bot?botId=${botId}`);
        if (res.ok) {
          const config = await res.json();
          setBotName(config.botName || 'Chat Assistant');
          setWelcomeMessage(config.welcomeMessage || 'Hello! How can I help you?');
          setThemeColor(config.themeColor || '#4F46E5');
          setTextColor(config.textColor || '#1E293B');
          setBgColor(config.bgColor || '#FFFFFF');
          setPosition(config.position || 'bottom-right');
          setPadding(config.padding || '16');
          setIconPadding(config.iconPadding || '12');
          setCustomCss(config.customCss || '');
          setBotActive(config.botActive ?? true);
          setAiEnabled(config.aiEnabled ?? true);
          setAiProvider(config.aiProvider || 'gemini');
          setApiKey(config.apiKey || '');
          setSystemPrompt(config.systemPrompt || 'You are a helpful customer support assistant. Answer concisely and politely.');
          setQuickOptions(config.quickOptions || []);
          setLeadCaptureEnabled(config.leadCaptureEnabled ?? false);
          setLeadCapturePrompt(
            config.leadCapturePrompt || "Want us to follow up? Leave your details and we'll get back to you."
          );
          setLeadCaptureTriggerCount(String(config.leadCaptureTriggerCount ?? 0));
          setNotificationEmail(config.notificationEmail || '');
          setPreChatFormEnabled(config.preChatFormEnabled ?? false);
          setLogoUrl(config.logoUrl || '');
          setFaviconUrl(config.faviconUrl || '');
        }
      } catch (err) {
        console.error('Failed to load bot config:', err);
      }
    }
    if (botId) loadBotData();
  }, [botId]);

  // 2. Reload Widget Preview
  const reloadWidgetPreview = useCallback(() => {
    if (!botId) return;
    document.getElementById(`ilf-widget-container-${botId}`)?.remove();
    document.getElementById(`ilf-custom-style-${botId}`)?.remove();
    document.getElementById(`ilf-script-${botId}`)?.remove();

    const script = document.createElement('script');
    script.id = `ilf-script-${botId}`;
    script.src = `${window.location.origin}/widget.js?t=${Date.now()}`;
    script.setAttribute('data-bot-id', botId);
    script.async = true;
    document.body.appendChild(script);
  }, [botId]);

  useEffect(() => {
    reloadWidgetPreview();
  }, [reloadWidgetPreview]);

  // 3. Save Settings
  const handleSave = async () => {
    setSaving(true);
    setSaveStatus('');
    try {
      const res = await fetch('/api/bot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          botId,
          botName,
          welcomeMessage,
          themeColor,
          textColor,
          bgColor,
          position,
          padding,
          iconPadding,
          customCss,
          botActive,
          aiEnabled,
          aiProvider,
          apiKey,
          systemPrompt,
          quickOptions,
          leadCaptureEnabled,
          leadCapturePrompt,
          leadCaptureTriggerCount: Number(leadCaptureTriggerCount) || 0,
          notificationEmail,
          preChatFormEnabled,
          logoUrl,
          faviconUrl,
        }),
      });

      if (res.ok) {
        setSaveStatus('Settings saved successfully!');
        reloadWidgetPreview();
      } else {
        setSaveStatus('Error saving settings.');
      }
    } catch (err) {
      setSaveStatus('Error connecting to server.');
    } finally {
      setSaving(false);
      setTimeout(() => setSaveStatus(''), 3000);
    }
  };

  // Quick Option Handlers
  const addOption = () => {
    if (!optLabel.trim() || !optAnswer.trim()) return;
    setQuickOptions([...quickOptions, { label: optLabel.trim(), answer: optAnswer.trim() }]);
    setOptLabel('');
    setOptAnswer('');
  };

  const removeOption = (index: number) => {
    setQuickOptions(quickOptions.filter((_, i) => i !== index));
  };

  // Embed Code
  const embedCode = `<script src="${typeof window !== 'undefined' ? window.location.origin : ''}/widget.js" data-bot-id="${botId}" async></script>`;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(embedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Logo / Favicon upload
  const uploadImage = async (file: File, kind: 'logo' | 'favicon') => {
    const setUploading = kind === 'logo' ? setUploadingLogo : setUploadingFavicon;
    const setUrl = kind === 'logo' ? setLogoUrl : setFaviconUrl;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('botId', botId);
      formData.append('kind', kind);

      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        setUrl(data.url);
      } else {
        alert(data.error || `Failed to upload ${kind}.`);
      }
    } catch (err) {
      alert(`Network error uploading ${kind}.`);
    } finally {
      setUploading(false);
    }
  };

  const tabButtonClass = (tab: TabKey) =>
    `px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
      activeTab === tab ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
    }`;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-8">
      <div className="max-w-6xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex flex-wrap justify-between items-center gap-3 border-b border-slate-200 pb-4">
          <div>
            <Link href="/dashboard" className="text-xs text-indigo-600 hover:underline">← Back to Dashboard</Link>
            <h1 className="text-xl font-bold text-slate-900 mt-1">{botName}</h1>
            <p className="text-xs font-mono text-slate-400">ID: {botId}</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {saveStatus && <span className="text-xs font-medium text-emerald-600">{saveStatus}</span>}
            <Link href={`/dashboard/${botId}/chats`} className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold text-xs rounded-lg transition-colors">
              Chats
            </Link>
            <Link href={`/dashboard/${botId}/leads`} className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold text-xs rounded-lg transition-colors">
              Leads/Tickets
            </Link>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-lg transition-all cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Configuration'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main tabbed panel */}
          <div className="lg:col-span-2 space-y-4">
            {/* Tab nav */}
            <div className="bg-white p-1.5 rounded-2xl border border-slate-200 flex flex-wrap gap-1 shadow-xs">
              {TABS.map((t) => (
                <button key={t.key} onClick={() => setActiveTab(t.key)} className={tabButtonClass(t.key)}>
                  {t.label}
                </button>
              ))}
            </div>

            {/* GENERAL TAB */}
            {activeTab === 'general' && (
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                  <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Branding</h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Logo</label>
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden shrink-0">
                          {logoUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={logoUrl} alt="Logo" className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-[9px] text-slate-400">None</span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => logoInputRef.current?.click()}
                          disabled={uploadingLogo}
                          className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-lg transition-colors cursor-pointer"
                        >
                          {uploadingLogo ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                          {uploadingLogo ? 'Uploading...' : 'Upload'}
                        </button>
                        <input
                          ref={logoInputRef}
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/svg+xml"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) uploadImage(file, 'logo');
                            e.target.value = '';
                          }}
                        />
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1">Shown next to the bot name in the widget header.</p>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Favicon</label>
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden shrink-0">
                          {faviconUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={faviconUrl} alt="Favicon" className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-[9px] text-slate-400">None</span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => faviconInputRef.current?.click()}
                          disabled={uploadingFavicon}
                          className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-lg transition-colors cursor-pointer"
                        >
                          {uploadingFavicon ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                          {uploadingFavicon ? 'Uploading...' : 'Upload'}
                        </button>
                        <input
                          ref={faviconInputRef}
                          type="file"
                          accept="image/png,image/x-icon,image/vnd.microsoft.icon"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) uploadImage(file, 'favicon');
                            e.target.value = '';
                          }}
                        />
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1">Stored for future use on a standalone hosted chat page.</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                  <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">General Settings</h2>

                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <span className="text-xs font-semibold text-slate-700">Bot Active Status</span>
                    <input type="checkbox" checked={botActive} onChange={(e) => setBotActive(e.target.checked)} className="w-4 h-4 accent-indigo-600 cursor-pointer" />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Bot Name</label>
                    <input type="text" value={botName} onChange={(e) => setBotName(e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-indigo-500" />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Welcome Message</label>
                    <input type="text" value={welcomeMessage} onChange={(e) => setWelcomeMessage(e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-indigo-500" />
                    <p className="text-[11px] text-slate-400 mt-1">
                      Use <code className="bg-slate-100 px-1 rounded">{'{name}'}</code> to insert the visitor&apos;s name once captured (falls back to &ldquo;there&rdquo;).
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <div>
                      <span className="text-xs font-semibold text-slate-700 block">Require Name/Email/Phone Before Chatting</span>
                      <span className="text-[11px] text-slate-400">Captures visitor identity as a lead before the conversation starts.</span>
                    </div>
                    <input type="checkbox" checked={preChatFormEnabled} onChange={(e) => setPreChatFormEnabled(e.target.checked)} className="w-4 h-4 accent-indigo-600 cursor-pointer shrink-0 ml-3" />
                  </div>
                </div>
              </div>
            )}

            {/* AI TAB */}
            {activeTab === 'ai' && (
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                  <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">AI Integration</h2>

                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-700">Enable AI Engine</span>
                    <input type="checkbox" checked={aiEnabled} onChange={(e) => setAiEnabled(e.target.checked)} className="w-4 h-4 accent-indigo-600 cursor-pointer" />
                  </div>

                  {aiEnabled && (
                    <div className="space-y-4 pt-2 border-t border-slate-100">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Select AI Provider</label>
                        <select value={aiProvider} onChange={(e) => setAiProvider(e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-indigo-500 bg-white">
                          <option value="gemini">Google Gemini AI</option>
                          <option value="openai">OpenAI (GPT-4o Mini)</option>
                          <option value="claude">Anthropic Claude</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">API Key</label>
                        <div className="relative flex items-center">
                          <input
                            type="text"
                            placeholder={`Enter your ${aiProvider.toUpperCase()} API Key`}
                            value={keyRevealed ? apiKey : getMaskedKey(apiKey)}
                            onChange={(e) => setApiKey(e.target.value)}
                            className="w-full px-3 py-2 pr-28 border border-slate-200 rounded-lg text-xs outline-none focus:border-indigo-500 font-mono"
                          />
                          <div className="absolute right-1.5 flex items-center gap-1">
                            {keyRevealed && (
                              <button type="button" onClick={() => setKeyRevealed(false)} className="p-1 text-slate-400 hover:text-slate-600 transition-colors" title="Hide key">
                                <EyeOff className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {!keyRevealed ? (
                              <button type="button" onClick={() => setKeyRevealed(true)} className="flex items-center gap-1 px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 font-semibold text-[11px] rounded-md transition-colors cursor-pointer">
                                <Eye className="w-3 h-3" /> Reveal
                              </button>
                            ) : (
                              <button type="button" onClick={handleCopyApiKey} className={`flex items-center gap-1 px-2.5 py-1 text-white font-semibold text-[11px] rounded-md transition-colors cursor-pointer ${keyCopied ? 'bg-emerald-600' : 'bg-indigo-600 hover:bg-indigo-700'}`}>
                                {keyCopied ? (<><Check className="w-3 h-3" /> Copied!</>) : (<><Copy className="w-3 h-3" /> Copy</>)}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                  <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Bot Knowledge Base & Persona</h2>
                  <p className="text-xs text-slate-500">Provide background context, company policies, or specific instructions for the AI to follow.</p>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">System Prompt / Context Data</label>
                    <textarea rows={20} value={systemPrompt} onChange={(e) => setSystemPrompt(e.target.value)} placeholder="e.g. You are a support agent for ACME Corp. Free shipping applies on orders over $50..." className="w-full p-3 text-xs border border-slate-200 rounded-lg outline-none focus:border-indigo-500 resize-none font-sans" />
                  </div>
                </div>
              </div>
            )}

            {/* APPEARANCE TAB */}
            {activeTab === 'appearance' && (
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Layout & Appearance</h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Theme Color</label>
                    <input type="color" value={themeColor} onChange={(e) => setThemeColor(e.target.value)} className="w-full h-9 p-1 border border-slate-200 rounded-lg cursor-pointer bg-white" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Text Color</label>
                    <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} className="w-full h-9 p-1 border border-slate-200 rounded-lg cursor-pointer bg-white" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Background Color</label>
                    <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-full h-9 p-1 border border-slate-200 rounded-lg cursor-pointer bg-white" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Widget Position</label>
                    <select value={position} onChange={(e) => setPosition(e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-indigo-500 bg-white">
                      <option value="bottom-right">Bottom Right</option>
                      <option value="bottom-left">Bottom Left</option>
                      <option value="top-right">Top Right</option>
                      <option value="top-left">Top Left</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Window Padding (px)</label>
                    <input type="number" value={padding} onChange={(e) => setPadding(e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-indigo-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Icon Padding (px)</label>
                    <input type="number" value={iconPadding} onChange={(e) => setIconPadding(e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-indigo-500" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Custom CSS</label>
                  <textarea rows={20} value={customCss} placeholder=".ilf-chat-window { border-radius: 20px; }" onChange={(e) => setCustomCss(e.target.value)} className="w-full p-3 font-mono text-xs border border-slate-200 rounded-lg outline-none focus:border-indigo-500 resize-none" />
                </div>
              </div>
            )}

            {/* QUICK OPTIONS TAB */}
            {activeTab === 'quickOptions' && (
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Quick Option FAQ Sets</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <input type="text" placeholder="Option Question Label" value={optLabel} onChange={(e) => setOptLabel(e.target.value)} className="px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-indigo-500" />
                  <input type="text" placeholder="Automated Answer" value={optAnswer} onChange={(e) => setOptAnswer(e.target.value)} className="px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-indigo-500" />
                </div>
                <button type="button" onClick={addOption} className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-lg transition-colors cursor-pointer">
                  + Add Option
                </button>

                <div className="space-y-2 pt-2">
                  {quickOptions.map((opt, i) => (
                    <div key={i} className="flex justify-between items-center bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                      <div>
                        <p className="text-xs font-semibold text-slate-800">{opt.label}</p>
                        <p className="text-[11px] text-slate-500">{opt.answer}</p>
                      </div>
                      <button onClick={() => removeOption(i)} className="text-xs text-rose-500 hover:underline cursor-pointer">Remove</button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* LEAD CAPTURE TAB */}
            {activeTab === 'leadCapture' && (
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Lead Capture</h2>

                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-semibold text-slate-700 block">Enable Auto-Trigger</span>
                    <span className="text-[11px] text-slate-400">The &ldquo;Open a ticket&rdquo; menu option always works regardless of this setting.</span>
                  </div>
                  <input type="checkbox" checked={leadCaptureEnabled} onChange={(e) => setLeadCaptureEnabled(e.target.checked)} className="w-4 h-4 accent-indigo-600 cursor-pointer shrink-0 ml-3" />
                </div>

                <div className="space-y-4 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Notification Email</label>
                    <input type="email" placeholder="you@example.com" value={notificationEmail} onChange={(e) => setNotificationEmail(e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-indigo-500" />
                    <p className="text-[11px] text-slate-400 mt-1">Sent via Gmail whenever a visitor submits their details. Leave blank to disable email notifications (leads are still saved and viewable in the dashboard).</p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Capture Form Prompt</label>
                    <input type="text" value={leadCapturePrompt} onChange={(e) => setLeadCapturePrompt(e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-indigo-500" />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Auto-show After N Visitor Messages</label>
                    <input type="number" min="0" value={leadCaptureTriggerCount} onChange={(e) => setLeadCaptureTriggerCount(e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-indigo-500" />
                    <p className="text-[11px] text-slate-400 mt-1">0 = no automatic trigger — only shown via the &ldquo;Open a ticket&rdquo; menu option.</p>
                  </div>
                </div>
              </div>
            )}

            {/* Help TAB */}
            {activeTab === 'help' && (
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Help</h2>
                <div className="flex items-center justify-between">
                    <p className="text-xs text-slate-500 mt-1">
                        Help & Guide Topics.
                    </p>
                    <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 text-[10px] font-semibold uppercase tracking-wide">
                      Coming Soon
                    </span>
                  </div>
              </div>
            )}

            {/* Analytic s TAB */}
            {activeTab === 'analytics' && (
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Analytics</h2>
                 <div className="flex items-center justify-between">
                    <p className="text-xs text-slate-500 mt-1">
                        Analytics, configuration, and chatbot management.
                    </p>
                    <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 text-[10px] font-semibold uppercase tracking-wide">
                      Coming Soon
                    </span>
                  </div>
              </div>
            )}
          </div>

          {/* Embed Code Panel — always visible regardless of tab */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3 sticky top-8">
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Embed Code</h2>
              <p className="text-xs text-slate-500">Paste this script snippet before the closing <code className="bg-slate-100 px-1 py-0.5 rounded">&lt;/body&gt;</code> tag of any site.</p>
              <textarea readOnly value={embedCode} rows={4} className="w-full p-3 bg-slate-900 text-emerald-400 font-mono text-[11px] rounded-lg border-none outline-none resize-none" />
              <button onClick={handleCopyCode} className={`w-full py-2 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer ${copied ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-slate-800 hover:bg-slate-900'}`}>
                {copied ? 'Copied!' : 'Copy Embed Script'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}