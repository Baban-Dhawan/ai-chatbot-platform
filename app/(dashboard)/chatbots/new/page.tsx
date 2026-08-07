import ChatbotForm from '@/components/chatbot/ChatbotForm'

export default function NewChatbotPage(){

  return (
    <div className="p-8">

      <h1 className="text-3xl font-bold mb-8">
        Create Chatbot
      </h1>

      <ChatbotForm />

    </div>
  )
}