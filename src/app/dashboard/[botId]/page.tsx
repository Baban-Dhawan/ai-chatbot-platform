'use client';

import {
  useState,
  useEffect,
  useCallback,
  useRef,
  use,
} from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Eye,
  EyeOff,
  Copy,
  Check,
  Upload,
  Loader2,
  ChevronDown,
  Trash2,
  Pencil,
  BarChart3,
  LogOut,
  Bot,
  Settings,
  Sparkles,
  Palette,
  Zap,
  Users,
  HelpCircle,
  Code2,
  ExternalLink,
  ShieldCheck,
  Globe2,
  MessageSquare,
  Ticket,
  CircleCheck,
  CircleAlert,
  Plus,
  X,
  KeyRound,
  SlidersHorizontal,
  Info,
  RefreshCw,
  ListTree,
} from 'lucide-react';

interface QuickOption {
  label: string;
  answer: string;
}

interface HelpFaq {
  id: string;
  question: string;
  answer: string;
}

type TabKey =
  | 'general'
  | 'ai'
  | 'appearance'
  | 'quickOptions'
  | 'leadCapture'
  | 'help'
  | 'analytics';

interface TabConfig {
  key: TabKey;
  label: string;
  description: string;
  icon: React.ElementType;
}

const TABS: TabConfig[] = [
  {
    key: 'general',
    label: 'General',
    description: 'Identity & branding',
    icon: Settings,
  },
  {
    key: 'ai',
    label: 'AI Integration',
    description: 'Model & instructions',
    icon: Sparkles,
  },
  {
    key: 'appearance',
    label: 'Appearance',
    description: 'Colors & layout',
    icon: Palette,
  },
  {
    key: 'quickOptions',
    label: 'Quick Options',
    description: 'Suggested questions',
    icon: Zap,
  },
  {
    key: 'leadCapture',
    label: 'Lead Capture',
    description: 'Visitor information',
    icon: Users,
  },
  /* {
    key: 'help',
    label: 'Help & FAQ',
    description: 'Knowledge shortcuts',
    icon: HelpCircle,
  }, */
  {
    key: 'analytics',
    label: 'Analytics',
    description: 'Performance insights',
    icon: BarChart3,
  },
];

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

function SectionHeader({
  icon: Icon,
  title,
  description,
  badge,
}: {
  icon: React.ElementType;
  title: string;
  description?: string;
  badge?: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
        <Icon className="h-4 w-4" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-sm font-bold text-slate-900">{title}</h2>

          {badge && (
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
              {badge}
            </span>
          )}
        </div>

        {description && (
          <p className="mt-0.5 text-[11px] leading-5 text-slate-400">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
        checked ? 'bg-indigo-600' : 'bg-slate-200'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );
}

function FieldLabel({
  label,
  hint,
}: {
  label: string;
  hint?: string;
}) {
  return (
    <div className="mb-1.5">
      <label className="block text-xs font-semibold text-slate-700">
        {label}
      </label>

      {hint && (
        <p className="mt-0.5 text-[10px] leading-4 text-slate-400">
          {hint}
        </p>
      )}
    </div>
  );
}

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-800 outline-none transition-all placeholder:text-slate-300 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10';

const textareaClass =
  'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-xs text-slate-800 outline-none transition-all placeholder:text-slate-300 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 resize-none';

const cardClass =
  'rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]';

function RichTextEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (html: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current && ref.current) {
      ref.current.innerHTML = value || '';
      isFirstRender.current = false;
    }
  }, [value]);

  const exec = (cmd: string, arg?: string) => {
    ref.current?.focus();
    document.execCommand(cmd, false, arg);

    if (ref.current) {
      onChange(ref.current.innerHTML);
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex items-center gap-1 border-b border-slate-100 bg-slate-50/80 p-2">
        <button
          type="button"
          onClick={() => exec('bold')}
          className="flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold text-slate-600 hover:bg-white hover:text-indigo-600"
        >
          B
        </button>

        <button
          type="button"
          onClick={() => exec('italic')}
          className="flex h-7 w-7 items-center justify-center rounded-lg text-xs italic text-slate-600 hover:bg-white hover:text-indigo-600"
        >
          I
        </button>

        <button
          type="button"
          onClick={() => exec('underline')}
          className="flex h-7 w-7 items-center justify-center rounded-lg text-xs underline text-slate-600 hover:bg-white hover:text-indigo-600"
        >
          U
        </button>

        <div className="mx-1 h-4 w-px bg-slate-200" />

        <button
          type="button"
          onClick={() => exec('insertUnorderedList')}
          className="rounded-lg px-2 py-1.5 text-[11px] text-slate-600 hover:bg-white hover:text-indigo-600"
        >
          • List
        </button>

        <button
          type="button"
          onClick={() => exec('insertOrderedList')}
          className="rounded-lg px-2 py-1.5 text-[11px] text-slate-600 hover:bg-white hover:text-indigo-600"
        >
          1. List
        </button>

        <div className="mx-1 h-4 w-px bg-slate-200" />

        <button
          type="button"
          onClick={() => {
            const url = window.prompt('Link URL:');

            if (url) {
              exec('createLink', url);
            }
          }}
          className="rounded-lg px-2 py-1.5 text-[11px] text-slate-600 hover:bg-white hover:text-indigo-600"
        >
          Link
        </button>
      </div>

      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        onInput={() => {
          if (ref.current) {
            onChange(ref.current.innerHTML);
          }
        }}
        className="min-h-[140px] p-4 text-xs leading-6 text-slate-700 outline-none [&_a]:text-indigo-600 [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5"
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Page                                                                       */
/* -------------------------------------------------------------------------- */

export default function BotConfigPage({
  params,
}: {
  params: Promise<{ botId: string }>;
}) {
  const router = useRouter();
  const { botId } = use(params);

  const [activeTab, setActiveTab] = useState<TabKey>('general');

  /* ------------------------------------------------------------------------ */
  /* Bot Settings                                                             */
  /* ------------------------------------------------------------------------ */

  const [botName, setBotName] = useState('Chat Assistant');
  const [siteUrl, setSiteUrl] = useState('');
  const [sitemapUrl, setSitemapUrl] = useState('');
  const [sheetTabName, setSheetTabName] = useState('');
  const [sheetTabOptions, setSheetTabOptions] = useState<string[]>([]);
  const [sheetTabsLoading, setSheetTabsLoading] = useState(false);
  const [sheetTabsError, setSheetTabsError] = useState('');
  const [welcomeMessage, setWelcomeMessage] = useState(
    'Hello! How can I help you?'
  );

  const [themeColor, setThemeColor] = useState('#4F46E5');
  const [textColor, setTextColor] = useState('#1E293B');
  const [bgColor, setBgColor] = useState('#FFFFFF');

  const [position, setPosition] = useState('bottom-right');
  const [padding, setPadding] = useState('16');
  const [iconPadding, setIconPadding] = useState('12');
  const [customCss, setCustomCss] = useState('');
  const [botActive, setBotActive] = useState(true);

  /* Branding */

  const [logoUrl, setLogoUrl] = useState('');
  const [faviconUrl, setFaviconUrl] = useState('');
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingFavicon, setUploadingFavicon] = useState(false);

  const logoInputRef = useRef<HTMLInputElement>(null);
  const faviconInputRef = useRef<HTMLInputElement>(null);

  /* Pre-chat */

  const [preChatFormEnabled, setPreChatFormEnabled] = useState(false);

  /* AI */

  const [aiEnabled, setAiEnabled] = useState(true);
  const [aiProvider, setAiProvider] = useState('gemini');
  const [apiKey, setApiKey] = useState('');
  const [systemPrompt, setSystemPrompt] = useState(
    'You are a helpful customer support assistant. Answer concisely and politely.'
  );

  /* Quick Options */

  const [quickOptions, setQuickOptions] = useState<QuickOption[]>([]);
  const [optLabel, setOptLabel] = useState('');
  const [optAnswer, setOptAnswer] = useState('');

  /* Lead Capture */

  const [leadCaptureEnabled, setLeadCaptureEnabled] = useState(false);
  const [leadCapturePrompt, setLeadCapturePrompt] = useState(
    "Want us to follow up? Leave your details and we'll get back to you."
  );
  const [leadCaptureTriggerCount, setLeadCaptureTriggerCount] =
    useState('0');
  const [notificationEmail, setNotificationEmail] = useState('');

  /* FAQ */

  const [helpFaqs, setHelpFaqs] = useState<HelpFaq[]>([]);
  const [faqQuestion, setFaqQuestion] = useState('');
  const [faqAnswer, setFaqAnswer] = useState('');
  const [editingFaqId, setEditingFaqId] = useState<string | null>(null);
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);

  /* UI */

  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState('');
  const [copied, setCopied] = useState(false);

  const [keyRevealed, setKeyRevealed] = useState(false);
  const [keyCopied, setKeyCopied] = useState(false);

  /* ------------------------------------------------------------------------ */
  /* API Key                                                                   */
  /* ------------------------------------------------------------------------ */

  const getMaskedKey = (key: string) => {
    if (!key) return '';

    if (key.length <= 8) {
      return '•'.repeat(key.length);
    }

    return `${key.slice(0, 4)}${'•'.repeat(16)}${key.slice(-4)}`;
  };

  const handleCopyApiKey = async () => {
    if (!apiKey) return;

    try {
      await navigator.clipboard.writeText(apiKey);
      setKeyCopied(true);

      setTimeout(() => {
        setKeyCopied(false);
      }, 2000);
    } catch (err) {
      console.error('Failed to copy key:', err);
    }
  };

  /* ------------------------------------------------------------------------ */
  /* Load Bot                                                                  */
  /* ------------------------------------------------------------------------ */

  useEffect(() => {
    async function loadBotData() {
      try {
        const res = await fetch(`/api/admin/bot?botId=${botId}`);

        if (!res.ok) return;

        const config = await res.json();

        setBotName(config.botName || 'Chat Assistant');
        setSiteUrl(config.siteUrl || '');
        setSitemapUrl(config.sitemapUrl || '');
        setSheetTabName(config.sheetTabName || '');
        setWelcomeMessage(
          config.welcomeMessage || 'Hello! How can I help you?'
        );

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

        setSystemPrompt(
          config.systemPrompt ||
            'You are a helpful customer support assistant. Answer concisely and politely.'
        );

        setQuickOptions(config.quickOptions || []);

        setLeadCaptureEnabled(config.leadCaptureEnabled ?? false);

        setLeadCapturePrompt(
          config.leadCapturePrompt ||
            "Want us to follow up? Leave your details and we'll get back to you."
        );

        setLeadCaptureTriggerCount(
          String(config.leadCaptureTriggerCount ?? 0)
        );

        setNotificationEmail(config.notificationEmail || '');
        setPreChatFormEnabled(config.preChatFormEnabled ?? false);

        setLogoUrl(config.logoUrl || '');
        setFaviconUrl(config.faviconUrl || '');

        setHelpFaqs(config.helpFaqs || []);
      } catch (err) {
        console.error('Failed to load bot config:', err);
      }
    }

    if (botId) {
      loadBotData();
    }
  }, [botId]);

  /* ------------------------------------------------------------------------ */
  /* Widget Preview                                                            */
  /* ------------------------------------------------------------------------ */

  const reloadWidgetPreview = useCallback(() => {
    if (!botId) return;

    document
      .getElementById(`ilf-widget-container-${botId}`)
      ?.remove();

    document
      .getElementById(`ilf-custom-style-${botId}`)
      ?.remove();

    document
      .getElementById(`ilf-script-${botId}`)
      ?.remove();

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

  /* ------------------------------------------------------------------------ */
  /* Save                                                                       */
  /* ------------------------------------------------------------------------ */

  const handleSave = async () => {
    setSaving(true);
    setSaveStatus('');

    try {
      const res = await fetch('/api/bot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          botId,
          botName,
          siteUrl,
          sitemapUrl,
          sheetTabName,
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
          leadCaptureTriggerCount:
            Number(leadCaptureTriggerCount) || 0,
          notificationEmail,
          preChatFormEnabled,
          logoUrl,
          faviconUrl,
          helpFaqs,
        }),
      });

      if (res.ok) {
        setSaveStatus('Settings saved successfully.');
        reloadWidgetPreview();
      } else {
        setSaveStatus('Unable to save settings.');
      }
    } catch {
      setSaveStatus('Error connecting to server.');
    } finally {
      setSaving(false);

      setTimeout(() => {
        setSaveStatus('');
      }, 3000);
    }
  };

  /* ------------------------------------------------------------------------ */
  /* Google Sheet Tabs (populated by the Apps Script automation externally) */
  /* ------------------------------------------------------------------------ */

  const fetchSheetTabs = useCallback(async () => {
    setSheetTabsLoading(true);
    setSheetTabsError('');

    try {
      const res = await fetch('/api/bot/sheet-tabs');
      const data = await res.json();

      if (res.ok) {
        setSheetTabOptions(Array.isArray(data.tabs) ? data.tabs : []);
      } else {
        setSheetTabsError(data.error || 'Unable to load sheet tabs.');
      }
    } catch {
      setSheetTabsError('Error connecting to server.');
    } finally {
      setSheetTabsLoading(false);
    }
  }, []);

  useEffect(() => {
    // Deferred via setTimeout rather than calling fetchSheetTabs() directly:
    // fetchSheetTabs' first statement is a setState (loading = true), and
    // calling a function whose synchronous portion sets state directly
    // inside an effect body is flagged by the React Compiler's effect
    // rules (see loadBotData above for the alternative shape — no setState
    // before its first await — which doesn't need this).
    const timer = setTimeout(() => {
      fetchSheetTabs();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchSheetTabs]);

  /* ------------------------------------------------------------------------ */
  /* Quick Options                                                              */
  /* ------------------------------------------------------------------------ */

  const addOption = () => {
    if (!optLabel.trim() || !optAnswer.trim()) return;

    setQuickOptions((prev) => [
      ...prev,
      {
        label: optLabel.trim(),
        answer: optAnswer.trim(),
      },
    ]);

    setOptLabel('');
    setOptAnswer('');
  };

  const removeOption = (index: number) => {
    setQuickOptions((prev) =>
      prev.filter((_, i) => i !== index)
    );
  };

  /* ------------------------------------------------------------------------ */
  /* FAQs                                                                       */
  /* ------------------------------------------------------------------------ */

  const resetFaqForm = () => {
    setFaqQuestion('');
    setFaqAnswer('');
    setEditingFaqId(null);
  };

  const saveFaq = () => {
    if (!faqQuestion.trim() || !faqAnswer.trim()) {
      alert('Please fill in both the question and the answer.');
      return;
    }

    if (editingFaqId) {
      setHelpFaqs((prev) =>
        prev.map((faq) =>
          faq.id === editingFaqId
            ? {
                ...faq,
                question: faqQuestion.trim(),
                answer: faqAnswer,
              }
            : faq
        )
      );
    } else {
      setHelpFaqs((prev) => [
        ...prev,
        {
          id: `faq_${Date.now()}`,
          question: faqQuestion.trim(),
          answer: faqAnswer,
        },
      ]);
    }

    resetFaqForm();
  };

  const editFaq = (faq: HelpFaq) => {
    setEditingFaqId(faq.id);
    setFaqQuestion(faq.question);
    setFaqAnswer(faq.answer);
  };

  const deleteFaq = (id: string) => {
    setHelpFaqs((prev) =>
      prev.filter((faq) => faq.id !== id)
    );

    if (editingFaqId === id) {
      resetFaqForm();
    }
  };

  /* ------------------------------------------------------------------------ */
  /* Embed                                                                     */
  /* ------------------------------------------------------------------------ */

  const embedCode = `<script src="${
    typeof window !== 'undefined'
      ? window.location.origin
      : ''
  }/widget.js" data-bot-id="${botId}" async></script>`;

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(embedCode);

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      console.error('Unable to copy embed code.');
    }
  };

  /* ------------------------------------------------------------------------ */
  /* Upload                                                                     */
  /* ------------------------------------------------------------------------ */

  const uploadImage = async (
    file: File,
    kind: 'logo' | 'favicon'
  ) => {
    const setUploading =
      kind === 'logo'
        ? setUploadingLogo
        : setUploadingFavicon;

    const setUrl =
      kind === 'logo'
        ? setLogoUrl
        : setFaviconUrl;

    setUploading(true);

    try {
      const formData = new FormData();

      formData.append('file', file);
      formData.append('botId', botId);
      formData.append('kind', kind);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        setUrl(data.url);
      } else {
        alert(
          data.error ||
            `Failed to upload ${kind}.`
        );
      }
    } catch {
      alert(`Network error uploading ${kind}.`);
    } finally {
      setUploading(false);
    }
  };

  const displaySiteUrl = siteUrl
    ? siteUrl
        .replace(/^https?:\/\//, '')
        .replace(/\/$/, '')
    : null;

  const activeTabConfig = TABS.find(
    (tab) => tab.key === activeTab
  );

  /* ------------------------------------------------------------------------ */
  /* Render                                                                    */
  /* ------------------------------------------------------------------------ */

  return (
    <div className="min-h-screen bg-[#f7f8fc] text-slate-800">
      {/* ------------------------------------------------------------------ */}
      {/* TOP BAR                                                             */}
      {/* ------------------------------------------------------------------ */}

      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="flex items-center gap-3"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 shadow-lg shadow-indigo-500/20">
                <Bot className="h-5 w-5 text-white" />
              </div>

              <div>
                <div className="text-sm font-bold tracking-tight text-slate-900">
                  Chatbot Studio
                </div>

                <div className="hidden text-[10px] font-medium text-slate-400 sm:block">
                  AI Assistant Platform
                </div>
              </div>
            </Link>

            <div className="mx-2 hidden h-5 w-px bg-slate-200 sm:block" />

            <div className="hidden items-center gap-2 text-xs text-slate-400 sm:flex">
              <Link
                href="/dashboard"
                className="hover:text-slate-700"
              >
                Dashboard
              </Link>

              <span>/</span>

              <span className="font-medium text-slate-600">
                {botName}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={`/dashboard/${botId}/chats`}
              className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 sm:inline-flex"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Chats
            </Link>

            <Link
              href={`/dashboard/${botId}/tickets`}
              className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 sm:inline-flex"
            >
              <Ticket className="h-3.5 w-3.5" />
              Tickets
            </Link>

            <button
              type="button"
              onClick={async () => {
                await fetch('/api/auth/logout', {
                  method: 'POST',
                });

                router.push('/');
              }}
              title="Log out"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-slate-800"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* ------------------------------------------------------------------ */}
      {/* MAIN                                                                */}
      {/* ------------------------------------------------------------------ */}

      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {/* Page heading */}

        <div className="mb-7 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">

          <div className="flex items-center gap-3">
            {saveStatus && (
              <div
                className={`hidden items-center gap-1.5 text-xs font-semibold sm:flex ${
                  saveStatus.includes('successfully')
                    ? 'text-emerald-600'
                    : 'text-rose-600'
                }`}
              >
                {saveStatus.includes('successfully') ? (
                  <CircleCheck className="h-4 w-4" />
                ) : (
                  <CircleAlert className="h-4 w-4" />
                )}

                {saveStatus}
              </div>
            )}
          </div>
        </div>

        {/* Mobile navigation */}

        <div className="mb-5 overflow-x-auto lg:hidden">
          <div className="flex min-w-max gap-2">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.key;

              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                      : 'border border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[230px_minmax(0,1fr)_300px]">
          {/* ---------------------------------------------------------------- */}
          {/* LEFT SIDEBAR                                                     */}
          {/* ---------------------------------------------------------------- */}

          <aside className="hidden lg:block">
            <div className="sticky top-[92px] space-y-4">
              <div className={`${cardClass} p-3`}>
                <div className="mb-2 px-2.5 py-2">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    {botName} Configuration
                  </p>
                </div>

                <nav className="space-y-1">
                  {TABS.map((tab) => {
                    const Icon = tab.icon;
                    const active =
                      activeTab === tab.key;

                    return (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() =>
                          setActiveTab(tab.key)
                        }
                        className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                          active
                            ? 'bg-indigo-50 text-indigo-700'
                            : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                        }`}
                      >
                        <div
                          className={`flex h-7 w-7 items-center justify-center rounded-lg ${
                            active
                              ? 'bg-indigo-600 text-white shadow-sm'
                              : 'bg-slate-100 text-slate-400 group-hover:bg-white group-hover:text-slate-600'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </div>

                        <div className="min-w-0">
                          <p className="text-[11px] font-bold">
                            {tab.label}
                          </p>

                          <p
                            className={`mt-0.5 truncate text-[9px] ${
                              active
                                ? 'text-indigo-400'
                                : 'text-slate-400'
                            }`}
                          >
                            {tab.description}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className={`${cardClass} overflow-hidden`}>
                <div className="bg-gradient-to-br from-indigo-600 to-violet-600 p-4 text-white">
                  <Sparkles className="mb-3 h-5 w-5" />

                  <p className="text-xs font-bold">
                    Make your bot smarter
                  </p>

                  <p className="mt-1 text-[10px] leading-4 text-indigo-100">
                    Add company information and instructions in the AI settings.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab('ai')}
                  className="w-full px-4 py-2.5 text-left text-[10px] font-bold text-indigo-600 hover:bg-indigo-50"
                >
                  Configure AI →
                </button>
              </div>
            </div>
          </aside>

          {/* ---------------------------------------------------------------- */}
          {/* CENTER CONTENT                                                   */}
          {/* ---------------------------------------------------------------- */}

          <section className="min-w-0">
            {/* Current section heading */}

            <div className="mb-5 hidden">
              <div className="flex items-center gap-2">
                {activeTabConfig && (
                  <activeTabConfig.icon className="h-4 w-4 text-indigo-600" />
                )}

                <h2 className="text-sm font-bold text-slate-900">
                  {activeTabConfig?.label}
                </h2>
              </div>

              <p className="mt-1 text-xs text-slate-400">
                {activeTabConfig?.description}
              </p>
            </div>

            {/* ============================================================ */}
            {/* GENERAL                                                       */}
            {/* ============================================================ */}

            {activeTab === 'general' && (
              <div className="space-y-5">
                {/* Status */}

                <div
                  className={`rounded-2xl border p-4 ${
                    botActive
                      ? 'border-emerald-100 bg-emerald-50/60'
                      : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                          botActive
                            ? 'bg-emerald-100 text-emerald-600'
                            : 'bg-slate-200 text-slate-500'
                        }`}
                      >
                        <ShieldCheck className="h-4 w-4" />
                      </div>

                      <div>
                        <p className="text-xs font-bold text-slate-800">
                          Bot availability
                        </p>

                        <p className="mt-0.5 text-[10px] text-slate-400">
                          {botActive
                            ? 'Your chatbot is currently available to visitors.'
                            : 'Your chatbot is currently hidden from visitors.'}
                        </p>
                      </div>
                    </div>

                    <Toggle
                      checked={botActive}
                      onChange={setBotActive}
                      label="Bot active status"
                    />
                  </div>
                </div>

                {/* Branding */}

                <div className={`${cardClass} p-5 sm:p-6`}>
                  <SectionHeader
                    icon={Palette}
                    title="Branding"
                    description="Control how your chatbot identifies your business."
                  />

                  <div className="mt-6 space-y-5">
                    <div>
                      <FieldLabel
                        label="Website URL"
                        hint="Used to identify the website connected to this chatbot."
                      />

                      <div className="relative">
                        <Globe2 className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-300" />

                        <input
                          type="url"
                          placeholder="https://yourclientsite.com"
                          value={siteUrl}
                          onChange={(e) =>
                            setSiteUrl(e.target.value)
                          }
                          className={`${inputClass} pl-10`}
                        />
                        {siteUrl.trim() && (
      <a
        href={siteUrl.trim()}
        target="_blank"
        rel="noopener noreferrer"
        title={`Open ${siteUrl.trim()}`}
        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
      >
        <ExternalLink className="w-3.5 h-3.5" />
      </a>
    )}
                      </div>
                    </div>

                    <div>
                      <FieldLabel
                        label="Sitemap URL"
                        hint="Reference only — the site's sitemap.xml link. Crawling and keeping pages up to date happens in the shared Google Sheet (via the Site Automation Apps Script), not here."
                      />

                      <div className="relative">
                        <ListTree className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-300" />

                        <input
                          type="url"
                          placeholder="https://yourclientsite.com/sitemap.xml"
                          value={sitemapUrl}
                          onChange={(e) => setSitemapUrl(e.target.value)}
                          className={`${inputClass} pl-10`}
                        />
                      </div>
                    </div>

                    <div>
                      <FieldLabel
                        label="Google Sheet Tab"
                        hint="Pick the tab in the shared Site Automation spreadsheet that holds this project's pages (title, URL, feature image). The chatbot pulls from whatever tab you pick here."
                      />

                      <div className="flex items-center gap-2">
                        <div className="relative flex-1">
                          <ListTree className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-300" />

                          <select
                            value={sheetTabName}
                            onChange={(e) => setSheetTabName(e.target.value)}
                            className={`${inputClass} pl-10 appearance-none`}
                          >
                            <option value="">— No tab selected —</option>
                            {sheetTabOptions.map((tab) => (
                              <option key={tab} value={tab}>
                                {tab}
                              </option>
                            ))}
                            {/* Keep a saved value selectable even if the tab list hasn't loaded yet */}
                            {sheetTabName && !sheetTabOptions.includes(sheetTabName) && (
                              <option value={sheetTabName}>{sheetTabName}</option>
                            )}
                          </select>
                        </div>

                        <button
                          type="button"
                          onClick={fetchSheetTabs}
                          disabled={sheetTabsLoading}
                          title="Refresh tab list"
                          className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {sheetTabsLoading ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <RefreshCw className="h-4 w-4" />
                          )}
                        </button>
                      </div>

                      {sheetTabsError ? (
                        <p className="mt-2 flex items-center gap-1 text-[10px] font-medium text-rose-500">
                          <CircleAlert className="h-3.5 w-3.5" />
                          {sheetTabsError}
                        </p>
                      ) : sheetTabName ? (
                        <p className="mt-2 flex items-center gap-1 text-[10px] font-medium text-emerald-600">
                          <CircleCheck className="h-3.5 w-3.5" />
                          Reading pages from the &quot;{sheetTabName}&quot; tab
                        </p>
                      ) : (
                        <p className="mt-2 text-[10px] text-slate-400">
                          No tab selected — the widget won&apos;t suggest pages until you pick one.
                        </p>
                      )}
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">
                      {/* Logo */}

                      <div>
                        <FieldLabel
                          label="Brand Logo"
                          hint="Displayed in the widget header."
                        />

                        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 p-4">
                          <div className="flex items-center gap-4">
                            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                              {logoUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={logoUrl}
                                  alt="Logo"
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <Bot className="h-6 w-6 text-slate-300" />
                              )}
                            </div>

                            <div className="min-w-0">
                              <p className="text-xs font-bold text-slate-700">
                                {logoUrl
                                  ? 'Logo uploaded'
                                  : 'No logo uploaded'}
                              </p>

                              <p className="mt-1 text-[10px] leading-4 text-slate-400">
                                PNG, JPG, WEBP or SVG
                              </p>

                              <button
                                type="button"
                                onClick={() =>
                                  logoInputRef.current?.click()
                                }
                                disabled={uploadingLogo}
                                className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-[10px] font-bold text-slate-600 shadow-sm ring-1 ring-slate-200 transition hover:bg-slate-50 disabled:opacity-50"
                              >
                                {uploadingLogo ? (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                ) : (
                                  <Upload className="h-3 w-3" />
                                )}

                                {uploadingLogo
                                  ? 'Uploading...'
                                  : 'Upload logo'}
                              </button>

                              <input
                                ref={logoInputRef}
                                type="file"
                                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                                className="hidden"
                                onChange={(e) => {
                                  const file =
                                    e.target.files?.[0];

                                  if (file) {
                                    uploadImage(
                                      file,
                                      'logo'
                                    );
                                  }

                                  e.target.value = '';
                                }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Favicon */}

                      <div>
                        <FieldLabel
                          label="Favicon"
                          hint="Used on your future hosted chat page."
                        />

                        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 p-4">
                          <div className="flex items-center gap-4">
                            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                              {faviconUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={faviconUrl}
                                  alt="Favicon"
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <Globe2 className="h-6 w-6 text-slate-300" />
                              )}
                            </div>

                            <div className="min-w-0">
                              <p className="text-xs font-bold text-slate-700">
                                {faviconUrl
                                  ? 'Favicon uploaded'
                                  : 'No favicon uploaded'}
                              </p>

                              <p className="mt-1 text-[10px] leading-4 text-slate-400">
                                PNG or ICO
                              </p>

                              <button
                                type="button"
                                onClick={() =>
                                  faviconInputRef.current?.click()
                                }
                                disabled={uploadingFavicon}
                                className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-[10px] font-bold text-slate-600 shadow-sm ring-1 ring-slate-200 transition hover:bg-slate-50 disabled:opacity-50"
                              >
                                {uploadingFavicon ? (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                ) : (
                                  <Upload className="h-3 w-3" />
                                )}

                                {uploadingFavicon
                                  ? 'Uploading...'
                                  : 'Upload icon'}
                              </button>

                              <input
                                ref={faviconInputRef}
                                type="file"
                                accept="image/png,image/x-icon,image/vnd.microsoft.icon"
                                className="hidden"
                                onChange={(e) => {
                                  const file =
                                    e.target.files?.[0];

                                  if (file) {
                                    uploadImage(
                                      file,
                                      'favicon'
                                    );
                                  }

                                  e.target.value = '';
                                }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* General */}

                <div className={`${cardClass} p-5 sm:p-6`}>
                  <SectionHeader
                    icon={Settings}
                    title="General Settings"
                    description="Configure the chatbot's basic identity and behavior."
                  />

                  <div className="mt-6 space-y-5">
                    <div>
                      <FieldLabel label="Bot Name" />

                      <input
                        type="text"
                        value={botName}
                        onChange={(e) =>
                          setBotName(e.target.value)
                        }
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <FieldLabel
                        label="Welcome Message"
                        hint="Use {name} to personalize the message after visitor identity is captured."
                      />

                      <input
                        type="text"
                        value={welcomeMessage}
                        onChange={(e) =>
                          setWelcomeMessage(e.target.value)
                        }
                        className={inputClass}
                      />
                    </div>

                    <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="text-xs font-bold text-slate-700">
                            Require visitor details before chat
                          </p>

                          <p className="mt-1 max-w-xl text-[10px] leading-4 text-slate-400">
                            Ask visitors for their name, email and
                            phone before they start chatting.
                          </p>
                        </div>

                        <Toggle
                          checked={preChatFormEnabled}
                          onChange={setPreChatFormEnabled}
                          label="Require visitor details"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================ */}
            {/* AI                                                             */}
            {/* ============================================================ */}

            {activeTab === 'ai' && (
              <div className="space-y-5">
                <div
                  className={`${cardClass} overflow-hidden`}
                >
                  <div className="border-b border-slate-100 bg-gradient-to-r from-indigo-50/70 to-violet-50/50 p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-4">
                      <SectionHeader
                        icon={Sparkles}
                        title="AI Engine"
                        description="Choose the AI provider powering your chatbot."
                      />

                      <Toggle
                        checked={aiEnabled}
                        onChange={setAiEnabled}
                        label="Enable AI engine"
                      />
                    </div>
                  </div>

                  {aiEnabled && (
                    <div className="space-y-5 p-5 sm:p-6">
                      <div>
                        <FieldLabel label="AI Provider" />

                        <div className="grid gap-3 sm:grid-cols-3">
                          {[
                            {
                              id: 'gemini',
                              name: 'Gemini',
                              desc: 'Google AI',
                            },
                            {
                              id: 'openai',
                              name: 'OpenAI',
                              desc: 'GPT models',
                            },
                            {
                              id: 'claude',
                              name: 'Claude',
                              desc: 'Anthropic',
                            },
                          ].map((provider) => {
                            const selected =
                              aiProvider === provider.id;

                            return (
                              <button
                                key={provider.id}
                                type="button"
                                onClick={() =>
                                  setAiProvider(
                                    provider.id
                                  )
                                }
                                className={`rounded-2xl border p-4 text-left transition ${
                                  selected
                                    ? 'border-indigo-500 bg-indigo-50/60 ring-2 ring-indigo-500/10'
                                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                                }`}
                              >
                                <div className="flex items-center justify-between">
                                  <div
                                    className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                                      selected
                                        ? 'bg-indigo-600 text-white'
                                        : 'bg-slate-100 text-slate-400'
                                    }`}
                                  >
                                    <Sparkles className="h-4 w-4" />
                                  </div>

                                  {selected && (
                                    <Check className="h-4 w-4 text-indigo-600" />
                                  )}
                                </div>

                                <p className="mt-3 text-xs font-bold text-slate-800">
                                  {provider.name}
                                </p>

                                <p className="mt-0.5 text-[10px] text-slate-400">
                                  {provider.desc}
                                </p>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <FieldLabel
                          label="API Key"
                          hint="Your provider API key is used to generate AI responses."
                        />

                        <div className="relative">
                          <KeyRound className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-300" />

                          <input
                            type="text"
                            placeholder={`Enter your ${aiProvider.toUpperCase()} API key`}
                            value={
                              keyRevealed
                                ? apiKey
                                : getMaskedKey(apiKey)
                            }
                            onChange={(e) =>
                              setApiKey(e.target.value)
                            }
                            className={`${inputClass} pl-10 pr-28 font-mono`}
                          />

                          <div className="absolute right-1.5 top-1/2 flex -translate-y-1/2 items-center gap-1">
                            {keyRevealed && (
                              <button
                                type="button"
                                onClick={() =>
                                  setKeyRevealed(false)
                                }
                                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                                title="Hide API key"
                              >
                                <EyeOff className="h-3.5 w-3.5" />
                              </button>
                            )}

                            {!keyRevealed ? (
                              <button
                                type="button"
                                onClick={() =>
                                  setKeyRevealed(true)
                                }
                                className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1.5 text-[10px] font-bold text-indigo-600 hover:bg-indigo-100"
                              >
                                <Eye className="h-3 w-3" />
                                Reveal
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={handleCopyApiKey}
                                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[10px] font-bold text-white ${
                                  keyCopied
                                    ? 'bg-emerald-600'
                                    : 'bg-indigo-600 hover:bg-indigo-700'
                                }`}
                              >
                                {keyCopied ? (
                                  <>
                                    <Check className="h-3 w-3" />
                                    Copied
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3 w-3" />
                                    Copy
                                  </>
                                )}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className={`${cardClass} p-5 sm:p-6`}>
                  <SectionHeader
                    icon={Bot}
                    title="Knowledge & Persona"
                    description="Tell your assistant about your business, policies, products and tone of voice."
                  />

                  <div className="mt-6">
                    <FieldLabel
                      label="System Prompt / Context"
                      hint="This context is passed to the AI when generating responses."
                    />

                    <textarea
                      rows={20}
                      value={systemPrompt}
                      onChange={(e) =>
                        setSystemPrompt(e.target.value)
                      }
                      placeholder="You are a support agent for ACME Corp..."
                      className={`${textareaClass} font-sans leading-6`}
                    />

                    <div className="mt-3 flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-[10px] leading-4 text-amber-700">
                      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      Keep instructions specific. Include business
                      policies, tone, pricing rules and things the AI
                      should never claim.
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================ */}
            {/* APPEARANCE                                                     */}
            {/* ============================================================ */}

            {activeTab === 'appearance' && (
              <div className="space-y-5">
                <div className={`${cardClass} p-5 sm:p-6`}>
                  <SectionHeader
                    icon={Palette}
                    title="Colors"
                    description="Customize the chatbot to match your brand."
                  />

                  <div className="mt-6 grid gap-4 md:grid-cols-3">
                    {[
                      {
                        label: 'Theme Color',
                        value: themeColor,
                        setter: setThemeColor,
                      },
                      {
                        label: 'Text Color',
                        value: textColor,
                        setter: setTextColor,
                      },
                      {
                        label: 'Background',
                        value: bgColor,
                        setter: setBgColor,
                      },
                    ].map((color) => (
                      <div
                        key={color.label}
                        className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4"
                      >
                        <FieldLabel label={color.label} />

                        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-2">
                          <input
                            type="color"
                            value={color.value}
                            onChange={(e) =>
                              color.setter(
                                e.target.value
                              )
                            }
                            className="h-10 w-10 cursor-pointer rounded-lg border-0 bg-transparent p-0"
                          />

                          <span className="font-mono text-xs font-semibold text-slate-600">
                            {color.value.toUpperCase()}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className={`${cardClass} p-5 sm:p-6`}>
                  <SectionHeader
                    icon={SlidersHorizontal}
                    title="Widget Layout"
                    description="Control the position and spacing of the chat widget."
                  />

                  <div className="mt-6 grid gap-4 md:grid-cols-3">
                    <div>
                      <FieldLabel label="Widget Position" />

                      <select
                        value={position}
                        onChange={(e) =>
                          setPosition(e.target.value)
                        }
                        className={inputClass}
                      >
                        <option value="bottom-right">
                          Bottom Right
                        </option>
                        <option value="bottom-left">
                          Bottom Left
                        </option>
                        <option value="top-right">
                          Top Right
                        </option>
                        <option value="top-left">
                          Top Left
                        </option>
                      </select>
                    </div>

                    <div>
                      <FieldLabel label="Window Padding" />

                      <div className="relative">
                        <input
                          type="number"
                          value={padding}
                          onChange={(e) =>
                            setPadding(e.target.value)
                          }
                          className={`${inputClass} pr-12`}
                        />

                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-slate-400">
                          px
                        </span>
                      </div>
                    </div>

                    <div>
                      <FieldLabel label="Icon Padding" />

                      <div className="relative">
                        <input
                          type="number"
                          value={iconPadding}
                          onChange={(e) =>
                            setIconPadding(e.target.value)
                          }
                          className={`${inputClass} pr-12`}
                        />

                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-slate-400">
                          px
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className={`${cardClass} p-5 sm:p-6`}>
                  <SectionHeader
                    icon={Code2}
                    title="Custom CSS"
                    description="Add advanced styling rules for your widget."
                  />

                  <div className="mt-6">
                    <textarea
                      rows={8}
                      value={customCss}
                      placeholder={`.ilf-chat-window {
  border-radius: 20px;
}`}
                      onChange={(e) =>
                        setCustomCss(e.target.value)
                      }
                      className={`${textareaClass} font-mono text-[11px] leading-5`}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================ */}
            {/* QUICK OPTIONS                                                  */}
            {/* ============================================================ */}

            {activeTab === 'quickOptions' && (
              <div className="space-y-5">
                <div className={`${cardClass} p-5 sm:p-6`}>
                  <SectionHeader
                    icon={Zap}
                    title="Quick Options"
                    description="Give visitors one-click questions with predefined answers."
                    badge={`${quickOptions.length} options`}
                  />

                  <div className="mt-6 rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4">
                    <div className="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
                      <input
                        type="text"
                        placeholder="Question label"
                        value={optLabel}
                        onChange={(e) =>
                          setOptLabel(e.target.value)
                        }
                        className={inputClass}
                      />

                      <input
                        type="text"
                        placeholder="Automated answer"
                        value={optAnswer}
                        onChange={(e) =>
                          setOptAnswer(e.target.value)
                        }
                        className={inputClass}
                      />

                      <button
                        type="button"
                        onClick={addOption}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-600/15 transition hover:bg-indigo-700"
                      >
                        <Plus className="h-4 w-4" />
                        Add
                      </button>
                    </div>
                  </div>
                </div>

                <div className={`${cardClass} p-5 sm:p-6`}>
                  <div className="space-y-3">
                    {quickOptions.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-6 py-12 text-center">
                        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-300 shadow-sm ring-1 ring-slate-200">
                          <Zap className="h-5 w-5" />
                        </div>

                        <p className="mt-3 text-xs font-bold text-slate-600">
                          No quick options yet
                        </p>

                        <p className="mx-auto mt-1 max-w-xs text-[10px] leading-4 text-slate-400">
                          Add common visitor questions above to make
                          conversations faster.
                        </p>
                      </div>
                    ) : (
                      quickOptions.map((opt, index) => (
                        <div
                          key={index}
                          className="group flex items-start gap-4 rounded-2xl border border-slate-200 p-4 transition hover:border-indigo-200 hover:bg-indigo-50/20"
                        >
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                            <span className="text-[10px] font-bold">
                              {index + 1}
                            </span>
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-slate-800">
                              {opt.label}
                            </p>

                            <p className="mt-1 text-[11px] leading-5 text-slate-500">
                              {opt.answer}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              removeOption(index)
                            }
                            className="rounded-lg p-2 text-slate-300 transition hover:bg-rose-50 hover:text-rose-600"
                            title="Remove option"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================ */}
            {/* LEAD CAPTURE                                                   */}
            {/* ============================================================ */}

            {activeTab === 'leadCapture' && (
              <div className="space-y-5">
                <div
                  className={`${cardClass} overflow-hidden`}
                >
                  <div className="border-b border-slate-100 bg-gradient-to-r from-emerald-50 to-teal-50/50 p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-4">
                      <SectionHeader
                        icon={Users}
                        title="Lead Capture"
                        description="Turn conversations into qualified leads."
                      />

                      <Toggle
                        checked={leadCaptureEnabled}
                        onChange={setLeadCaptureEnabled}
                        label="Enable lead capture"
                      />
                    </div>
                  </div>

                  <div className="space-y-5 p-5 sm:p-6">
                    <div>
                      <FieldLabel
                        label="Notification Email"
                        hint="Receives an email when a visitor submits their details."
                      />

                      <input
                        type="email"
                        placeholder="you@example.com"
                        value={notificationEmail}
                        onChange={(e) =>
                          setNotificationEmail(
                            e.target.value
                          )
                        }
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <FieldLabel
                        label="Capture Form Prompt"
                        hint="Message shown when asking the visitor for their information."
                      />

                      <input
                        type="text"
                        value={leadCapturePrompt}
                        onChange={(e) =>
                          setLeadCapturePrompt(
                            e.target.value
                          )
                        }
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <FieldLabel
                        label="Automatic Trigger"
                        hint="The form appears after this many visitor messages. Set to 0 to disable automatic triggering."
                      />

                      <div className="max-w-xs">
                        <div className="relative">
                          <input
                            type="number"
                            min="0"
                            value={leadCaptureTriggerCount}
                            onChange={(e) =>
                              setLeadCaptureTriggerCount(
                                e.target.value
                              )
                            }
                            className={`${inputClass} pr-20`}
                          />

                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-slate-400">
                            messages
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/60 p-3 text-[10px] leading-4 text-blue-700">
                      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />

                      <span>
                        Visitors can still manually open a ticket
                        or contact support regardless of the
                        automatic trigger setting.
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================ */}
            {/* HELP                                                           */}
            {/* ============================================================ */}

            {activeTab === 'help' && (
              <div className="space-y-5">
                <div className={`${cardClass} p-5 sm:p-6`}>
                  <SectionHeader
                    icon={HelpCircle}
                    title={
                      editingFaqId
                        ? 'Edit FAQ'
                        : 'Add FAQ'
                    }
                    description="Create reusable answers for common visitor questions."
                  />

                  <div className="mt-6 space-y-5">
                    <div>
                      <FieldLabel label="Question" />

                      <input
                        type="text"
                        value={faqQuestion}
                        onChange={(e) =>
                          setFaqQuestion(e.target.value)
                        }
                        placeholder="What's your return policy?"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <FieldLabel label="Answer" />

                      <RichTextEditor
                        value={faqAnswer}
                        onChange={setFaqAnswer}
                      />
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={saveFaq}
                        className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-600/15 transition hover:bg-indigo-700"
                      >
                        <Check className="h-3.5 w-3.5" />

                        {editingFaqId
                          ? 'Save Changes'
                          : 'Add Question'}
                      </button>

                      {editingFaqId && (
                        <button
                          type="button"
                          onClick={resetFaqForm}
                          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50"
                        >
                          <X className="h-3.5 w-3.5" />
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className={`${cardClass} p-5 sm:p-6`}>
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        FAQ Library
                      </h3>

                      <p className="mt-0.5 text-[10px] text-slate-400">
                        {helpFaqs.length} saved question
                        {helpFaqs.length === 1 ? '' : 's'}
                      </p>
                    </div>
                  </div>

                  {helpFaqs.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-6 py-12 text-center">
                      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-300 shadow-sm ring-1 ring-slate-200">
                        <HelpCircle className="h-5 w-5" />
                      </div>

                      <p className="mt-3 text-xs font-bold text-slate-600">
                        Your FAQ library is empty
                      </p>

                      <p className="mx-auto mt-1 max-w-xs text-[10px] leading-4 text-slate-400">
                        Add your most common customer questions
                        above.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {helpFaqs.map((faq) => {
                        const isOpen =
                          openFaqId === faq.id;

                        return (
                          <div
                            key={faq.id}
                            className="overflow-hidden rounded-2xl border border-slate-200"
                          >
                            <div className="flex items-center gap-2 bg-slate-50/70 px-4 py-3">
                              <button
                                type="button"
                                onClick={() =>
                                  setOpenFaqId(
                                    isOpen
                                      ? null
                                      : faq.id
                                  )
                                }
                                className="flex min-w-0 flex-1 items-center gap-3 text-left"
                              >
                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-slate-400 shadow-sm ring-1 ring-slate-200">
                                  <HelpCircle className="h-3.5 w-3.5" />
                                </span>

                                <span className="truncate text-xs font-bold text-slate-700">
                                  {faq.question}
                                </span>
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  editFaq(faq)
                                }
                                className="rounded-lg p-2 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600"
                                title="Edit"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  deleteFaq(faq.id)
                                }
                                className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                                title="Delete"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  setOpenFaqId(
                                    isOpen
                                      ? null
                                      : faq.id
                                  )
                                }
                                className="rounded-lg p-2 text-slate-400 hover:bg-white"
                              >
                                <ChevronDown
                                  className={`h-4 w-4 transition-transform ${
                                    isOpen
                                      ? 'rotate-180'
                                      : ''
                                  }`}
                                />
                              </button>
                            </div>

                            {isOpen && (
                              <div
                                className="border-t border-slate-100 px-4 py-4 text-xs leading-6 text-slate-600 [&_a]:text-indigo-600 [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5"
                                dangerouslySetInnerHTML={{
                                  __html: faq.answer,
                                }}
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ============================================================ */}
            {/* ANALYTICS                                                      */}
            {/* ============================================================ */}

            {activeTab === 'analytics' && (
              <div className={`${cardClass} overflow-hidden`}>
                <div className="bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-700 px-6 py-10 text-center text-white">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
                    <BarChart3 className="h-7 w-7" />
                  </div>

                  <h2 className="mt-5 text-lg font-bold">
                    Analytics are coming soon
                  </h2>

                  <p className="mx-auto mt-2 max-w-md text-xs leading-5 text-indigo-100">
                    Conversation volume, response times,
                    visitor engagement, lead conversion and
                    AI performance metrics will appear here.
                  </p>
                </div>

                <div className="grid gap-px bg-slate-100 sm:grid-cols-3">
                  {[
                    ['Conversations', '—'],
                    ['Leads Captured', '—'],
                    ['Avg. Response', '—'],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="bg-white p-5 text-center"
                    >
                      <p className="text-lg font-bold text-slate-900">
                        {value}
                      </p>

                      <p className="mt-1 text-[10px] font-semibold text-slate-400">
                        {label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* ---------------------------------------------------------------- */}
          {/* RIGHT SIDEBAR                                                     */}
          {/* ---------------------------------------------------------------- */}

          <aside>
            <div className="sticky top-[92px] space-y-4">
              
              {/* Status */}

              <div className={`${cardClass} p-4`}>
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                      botActive
                        ? 'bg-emerald-50 text-emerald-600'
                        : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        botActive
                          ? 'bg-emerald-500'
                          : 'bg-slate-400'
                      }`}
                    />
                  </div>

                  <div className="flex-1">
                    <p className="text-xs font-bold text-slate-700">
                      {botActive
                        ? 'Bot is live'
                        : 'Bot is paused'}
                    </p>

                    <p className="mt-0.5 text-[10px] text-slate-400">
                      {botActive
                        ? 'Visitors can interact with your assistant.'
                        : 'Visitors cannot open the assistant.'}
                    </p>
                  </div>
                </div>
              </div>
              
              {/* Save card */}

              <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-violet-50 p-4">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-indigo-600 shadow-sm">
                    <CircleCheck className="h-4 w-4" />
                  </div>

                  <div>
                    <p className="text-xs font-bold text-slate-800">
                      Configuration
                    </p>

                    <p className="text-[10px] text-slate-400">
                      Publish your latest changes.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:opacity-50"
                >
                  {saving ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Check className="h-3.5 w-3.5" />
                  )}

                  {saving
                    ? 'Saving...'
                    : 'Save Configuration'}
                </button>

                {saveStatus && (
                  <p
                    className={`mt-2 text-center text-[10px] font-semibold ${
                      saveStatus.includes(
                        'successfully'
                      )
                        ? 'text-emerald-600'
                        : 'text-rose-600'
                    }`}
                  >
                    {saveStatus}
                  </p>
                )}
              </div>

              {/* Embed */}

              <div className={`${cardClass} p-5`}>
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white">
                    <Code2 className="h-4 w-4" />
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Install widget
                    </h3>

                    <p className="mt-1 text-[10px] leading-4 text-slate-400">
                      Add this script before the closing
                      body tag on your website.
                    </p>
                  </div>
                </div>

                <div className="mt-4 overflow-hidden rounded-xl bg-slate-950">
                  <textarea
                    readOnly
                    value={embedCode}
                    rows={6}
                    className="w-full resize-none border-0 bg-transparent p-3 font-mono text-[10px] leading-5 text-emerald-400 outline-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleCopyCode}
                  className={`mt-3 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold text-white transition ${
                    copied
                      ? 'bg-emerald-600'
                      : 'bg-slate-900 hover:bg-slate-800'
                  }`}
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Copied to clipboard
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy embed code
                    </>
                  )}
                </button>
              </div>



            </div>
          </aside>
        </div>
      </main>

      {/* ------------------------------------------------------------------ */}
      {/* MOBILE SAVE BAR                                                     */}
      {/* ------------------------------------------------------------------ */}

      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 p-3 shadow-[0_-8px_30px_rgba(15,23,42,0.08)] backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-2xl items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-slate-800">
              {activeTabConfig?.label}
            </p>

            <p className="truncate text-[10px] text-slate-400">
              Unsaved changes are applied after saving.
            </p>
          </div>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-600/20 disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Check className="h-3.5 w-3.5" />
            )}

            Save
          </button>
        </div>
      </div>

      <div className="h-16 lg:hidden" />
    </div>
  );
}
