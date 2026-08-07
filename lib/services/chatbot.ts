import { supabase } from "@/lib/supabase/client";
import { v4 as uuid } from "uuid";

export async function createChatbot(
  userId: string,
  values: {
    name: string;
    company_name: string;
    website_url: string;
    welcome_message: string;
    primary_color: string;
  }
) {
  return supabase
    .from("chatbots")
    .insert({
      user_id: userId,
      widget_key: uuid(),
      ...values,
    })
    .select()
    .single();
}

export async function getChatbots(userId: string) {
  return supabase
    .from("chatbots")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
}

export async function getChatbot(id: string) {
  return supabase
    .from("chatbots")
    .select("*")
    .eq("id", id)
    .single();
}

export async function updateChatbot(id: string, values: any) {
  return supabase
    .from("chatbots")
    .update(values)
    .eq("id", id);
}

export async function deleteChatbot(id: string) {
  return supabase
    .from("chatbots")
    .delete()
    .eq("id", id);
}