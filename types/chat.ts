// types/chat.ts
export type MessageType = 'text' | 'lead_form' | 'product_list' | 'media';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  type: MessageType;
  text?: string;
  leadFormConfig?: {
    title: string;
    fields: ('name' | 'email' | 'phone')[];
    buttonText: string;
  };
  products?: {
    id: string;
    title: string;
    price: string;
    imageUrl: string;
    productUrl: string;
  }[];
  media?: {
    type: 'image' | 'video';
    url: string;
  };
}