'use client';

import { useState } from 'react';
import { Eye, EyeOff, Copy, Check } from 'lucide-react';

interface ApiKeyInputProps {
  apiKey: string;
  label?: string;
}

export default function ApiKeyInput({
  apiKey,
  label = 'API Key',
}: ApiKeyInputProps) {
  const [isRevealed, setIsRevealed] = useState(false);
  const [copied, setCopied] = useState(false);

  // Mask the API key (e.g., "sk-1234...5678")
  const getMaskedKey = (key: string) => {
    if (!key) return '';
    if (key.length <= 8) return '•'.repeat(key.length);
    return `${key.slice(0, 4)}${'•'.repeat(16)}${key.slice(-4)}`;
  };

  // Copy handler
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(apiKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy API key:', err);
    }
  };

  return (
    <div className="w-full max-w-md flex flex-col gap-1.5">
      {label && (
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {label}
        </label>
      )}

      <div className="relative flex items-center">
        {/* API Key Input Field */}
        <input
          type="text"
          readOnly
          value={isRevealed ? apiKey : getMaskedKey(apiKey)}
          className="w-full rounded-lg border border-gray-300 bg-gray-50 py-2.5 pl-3 pr-28 text-sm font-mono text-gray-900 focus:outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
        />

        {/* Dynamic Button Area */}
        <div className="absolute right-1.5 flex items-center gap-1">
          {/* Hide Button (Only shows after revealing) */}
          {isRevealed && (
            <button
              type="button"
              onClick={() => setIsRevealed(false)}
              className="p-1.5 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              title="Hide key"
            >
              <EyeOff className="h-4 w-4" />
            </button>
          )}

          {/* Action Button: Reveal -> Converts to Copy */}
          {!isRevealed ? (
            <button
              type="button"
              onClick={() => setIsRevealed(true)}
              className="flex items-center gap-1.5 rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-indigo-700 focus:outline-none dark:bg-indigo-500 dark:hover:bg-indigo-600"
            >
              <Eye className="h-3.5 w-3.5" />
              Reveal
            </button>
          ) : (
            <button
              type="button"
              onClick={handleCopy}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-white transition focus:outline-none ${
                copied
                  ? 'bg-green-600 hover:bg-green-700'
                  : 'bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600'
              }`}
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}