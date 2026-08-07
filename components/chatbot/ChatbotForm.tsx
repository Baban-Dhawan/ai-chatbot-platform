'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface ChatbotFormProps {
  chatbot?: {
    id?: string
    name?: string
    description?: string
    model?: string
    system_prompt?: string
  }
}

export default function ChatbotForm({ chatbot }: ChatbotFormProps) {
  const router = useRouter()

  const [loading, setLoading] = useState(false)

  const [form, setForm] = useState({
    name: chatbot?.name || '',
    description: chatbot?.description || '',
    model: chatbot?.model || 'gpt-5-mini',
    system_prompt: chatbot?.system_prompt || '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    setLoading(true)

    const response = await fetch(
      chatbot?.id
        ? `/api/chatbots/${chatbot.id}`
        : '/api/chatbots',
      {
        method: chatbot?.id ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(form),
      }
    )

    setLoading(false)

    if (response.ok) {
      router.push('/chatbots')
      router.refresh()
    }
  }


  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 max-w-2xl"
    >

      <div>
        <label className="block text-sm font-medium">
          Chatbot Name
        </label>

        <input
          className="mt-2 w-full rounded-lg border p-3"
          value={form.name}
          onChange={(e)=>
            setForm({
              ...form,
              name:e.target.value
            })
          }
          required
        />
      </div>


      <div>
        <label className="block text-sm font-medium">
          Description
        </label>

        <textarea
          className="mt-2 w-full rounded-lg border p-3"
          rows={4}
          value={form.description}
          onChange={(e)=>
            setForm({
              ...form,
              description:e.target.value
            })
          }
        />
      </div>


      <div>
        <label className="block text-sm font-medium">
          AI Model
        </label>

        <select
          className="mt-2 w-full rounded-lg border p-3"
          value={form.model}
          onChange={(e)=>
            setForm({
              ...form,
              model:e.target.value
            })
          }
        >
          <option value="gpt-5-mini">
            GPT-5 Mini
          </option>

          <option value="gpt-5">
            GPT-5
          </option>
        </select>
      </div>


      <div>
        <label className="block text-sm font-medium">
          System Prompt
        </label>

        <textarea
          className="mt-2 w-full rounded-lg border p-3"
          rows={8}
          value={form.system_prompt}
          onChange={(e)=>
            setForm({
              ...form,
              system_prompt:e.target.value
            })
          }
        />
      </div>


      <button
        disabled={loading}
        className="rounded-lg bg-black px-6 py-3 text-white"
      >
        {loading ? 'Saving...' : 'Save Chatbot'}
      </button>

    </form>
  )
}