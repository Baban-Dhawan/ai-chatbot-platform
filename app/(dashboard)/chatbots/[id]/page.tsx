import ChatbotForm from '@/components/chatbot/ChatbotForm'
import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'


export default async function ChatbotDetailPage({
 params
}:{
 params:{
  id:string
 }
}){


 const supabase = await createClient()


 const {
  data:chatbot
 } = await supabase
 .from('chatbots')
 .select('*')
 .eq('id',params.id)
 .single()



 if(!chatbot){
  notFound()
 }



 return (

  <div className="p-8">

    <h1 className="text-3xl font-bold mb-8">
      Edit Chatbot
    </h1>


    <ChatbotForm
      chatbot={chatbot}
    />


  </div>

 )

}