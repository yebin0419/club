'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter, useParams } from 'next/navigation'
import Input, { Textarea } from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { useToast } from '@/components/ui/Toast'

export default function NewEventPage() {
  const params = useParams()
  const clubId = params.clubId as string
  const [form, setForm] = useState({ title: '', event_date: '', location: '', description: '' })
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()
  const supabase = createClient()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    const { data: { user } } = await supabase.auth.getUser()

    const { data: event, error } = await supabase
      .from('events')
      .insert({ ...form, club_id: clubId, author_id: user!.id })
      .select()
      .single()

    if (error) {
      toast('행사 등록 중 오류가 발생했습니다.', 'error')
      setLoading(false)
      return
    }

    // 전체 부원 알림
    const { data: members } = await supabase
      .from('club_members')
      .select('user_id')
      .eq('club_id', clubId)
      .eq('status', 'approved')
      .neq('user_id', user!.id)

    if (members?.length) {
      await supabase.from('notifications').insert(
        members.map(m => ({
          user_id: m.user_id,
          type: 'event',
          content: `새 행사: ${form.title}`,
          related_id: clubId,
          related_type: 'event',
        }))
      )
    }

    toast('행사가 등록되었습니다.')
    router.push(`/clubs/${clubId}/events`)
  }

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(prev => ({ ...prev, [key]: e.target.value }))

  return (
    <div className="max-w-xl">
      <h2 className="text-lg font-bold text-gray-900 mb-6">행사 등록</h2>

      <form onSubmit={handleSubmit} className="card p-6 space-y-4">
        <Input label="행사명" value={form.title} onChange={set('title')} placeholder="행사 이름을 입력하세요" required />
        <Input label="일시" type="datetime-local" value={form.event_date} onChange={set('event_date')} required />
        <Input label="장소" value={form.location} onChange={set('location')} placeholder="장소 (선택)" />
        <Textarea label="설명" value={form.description} onChange={set('description')} placeholder="행사 설명을 입력하세요" rows={4} />

        <div className="flex gap-3 pt-2">
          <Button type="button" variant="secondary" className="flex-1" onClick={() => router.back()}>취소</Button>
          <Button type="submit" className="flex-1" loading={loading}>등록</Button>
        </div>
      </form>
    </div>
  )
}
