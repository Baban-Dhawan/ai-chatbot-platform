import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'


export default async function ChatbotsPage(){

  const supabase = await createClient()

  const {
    data:chatbots
  } = await supabase
    .from('chatbots')
    .select('*')
    .order('created_at',{
      ascending:false
    })


  return (

    <div className="p-8">

      <div className="flex justify-between items-center mb-8">

        <h1 className="text-3xl font-bold">
          Chatbots
        </h1>


        <Link
          href="/chatbots/new"
          className="rounded-lg bg-black text-white px-5 py-3"
        >
          + New Chatbot
        </Link>

      </div>



      <div className="grid md:grid-cols-3 gap-6">


        {
          chatbots?.map((bot)=>(

            <Link
              key={bot.id}
              href={`/chatbots/${bot.id}`}
              className="border rounded-xl p-6 hover:shadow"
            >

              <h2 className="font-semibold text-xl">
                {bot.name}
              </h2>

              <p className="text-gray-500 mt-2">
                {bot.description}
              </p>

              <div className="mt-4 text-sm">
                Model: {bot.model}
              </div>


            </Link>

          ))
        }


      </div>

    </div>

  )
}