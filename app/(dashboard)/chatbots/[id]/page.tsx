import ChatbotForm from "@/components/chatbot/ChatbotForm";
import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";


interface PageProps {
  params: Promise<{
    id: string;
  }>;
}


export default async function ChatbotDetailPage({
  params,
}: PageProps) {


  const { id } = await params;


  const supabase = await createClient();


  const {
    data: chatbot,
    error
  } = await supabase
    .from("chatbots")
    .select("*")
    .eq("id", id)
    .single();



  if(error || !chatbot){

    console.log("CHATBOT ERROR:", error);

    notFound();

  }



  return (

    <div className="p-8">


      <div className="mb-8">

        <h1 className="text-3xl font-bold">
          Edit Chatbot
        </h1>

        <p className="text-gray-500 mt-2">
          Update your AI assistant configuration
        </p>

      </div>



      <ChatbotForm
        chatbot={chatbot}
      />


    </div>

  );
}