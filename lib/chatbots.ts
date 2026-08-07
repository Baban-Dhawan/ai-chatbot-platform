import { supabase } from "./supabase/client";

export async function createChatbot(data: any) {
  return await supabase
    .from("chatbots")
    .insert(data)
    .select()
    .single();
}

export async function getChatbots(userId: string) {
  return await supabase
    .from("chatbots")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
}