'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Button from '@/components/ui/Button'
import { useToast } from '@/components/ui/Toast'
import { CheckCircle, XCircle, HelpCircle } from 'lucide-react'

interface Props {
  eventId: string
  userId: string
  currentResponse: string | null
}

const responses = [
  { value: 'yes', label: '참여', icon: CheckCircle, active: 'bg-green-600 text-white', inactive: 'border-green-200 text-green-600 hover:bg-green-50' },
  { value: 'no', label: '불참', icon: XCircle, active: 'bg-red-600 text-white', inactive: 'border-red-200 text-red-600 hover:bg-red-50' },
  { value: 'maybe', label: '미정', icon: HelpCircle, active: 'bg-yellow-500 text-white', inactive: 'border-yellow-200 text-yellow-600 hover:bg-yellow-50' },
]

export default function EventResponseButtons({ eventId, userId, currentResponse }: Props) {
  const [selected, setSelected] = useState(currentResponse)
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const supabase = createClient()

  async function handleResponse(value: string) {
    setLoading(true)
    const { error } = await supabase
      .from('event_responses')
      .upsert({ event_id: eventId, user_id: userId, response: value }, { onConflict: 'event_id,user_id' })

    setLoading(false)
    if (error) { toast('오류가 발생했습니다.', 'error'); return }
    setSelected(value)
    toast('응답이 저장되었습니다.')
  }

  return (
    <div className="flex gap-2">
      {responses.map(({ value, label, icon: Icon, active, inactive }) => (
        <button
          key={value}
          onClick={() => handleResponse(value)}
          disabled={loading}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg border-2 text-sm font-medium transition disabled:opacity-50
            ${selected === value ? active : `bg-white border ${inactive}`}`}
        >
          <Icon className="w-4 h-4" />
          {label}
        </button>
      ))}
    </div>
  )
}
