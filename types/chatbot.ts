export interface Chatbot {
  id: string;
  user_id: string;
  widget_key: string;

  name: string;
  company_name: string;
  website_url: string;

  welcome_message: string;

  primary_color: string;

  avatar_url: string | null;

  created_at: string;
}