'use client';

import { LeadCaptureCard } from './LeadCaptureCard';
import { ProductCarousel, Product } from './ProductCarousel';
import { MediaViewer } from './MediaViewer';

export interface Message {
  id: string;
  sender: 'user' | 'bot';
  type: 'text' | 'lead_form' | 'product_list' | 'media';
  text?: string;
  products?: Product[];
  media?: {
    type: 'image' | 'video';
    url: string;
    caption?: string;
  };
}

export interface MessageListProps {
  messages: Message[];
  botId: string;
}

export function MessageList({ messages, botId }: MessageListProps) {
  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-3">
      {messages.map((message) => (
        <div
          key={message.id}
          className={`flex flex-col ${
            message.sender === 'user' ? 'items-end' : 'items-start'
          }`}
        >
          {/* Main Text Bubble */}
          {message.text && (
            <div
              className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs font-normal leading-relaxed ${
                message.sender === 'user'
                  ? 'bg-indigo-600 text-white rounded-br-xs'
                  : 'bg-slate-100 text-slate-800 rounded-bl-xs'
              }`}
            >
              {message.text}
            </div>
          )}

          {/* Render Rich Payload Components based on Message Type */}
          {message.sender === 'bot' && (
            <div className="w-full max-w-[90%]">
              {message.type === 'lead_form' && (
                <LeadCaptureCard botId={botId} />
              )}

              {message.type === 'product_list' && message.products && (
                <ProductCarousel products={message.products} />
              )}

              {message.type === 'media' && message.media && (
                <MediaViewer
                  type={message.media.type}
                  url={message.media.url}
                  caption={message.media.caption}
                />
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}