'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Modal from '@/components/ui/Modal'
import Button from '@/components/ui/Button'
import Input, { Textarea } from '@/components/ui/Input'
import { useToast } from '@/components/ui/Toast'
import { Plus } from 'lucide-react'

interface Props { clubId: string; userId: string }

export default function CreateSubgroupModal({ clubId, userId }: Props) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ name: '', description: '' })
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const supabase = createClient()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    const { data: sg, error } = await supabase
      .from('subgroups')
      .insert({ club_id: clubId, name: form.name, description: form.description, created_by: userId })
      .select()
      .single()

    if (error || !sg) { toast('생성 실패', 'error'); setLoading(false); return }

    await supabase.from('subgroup_members').insert({ subgroup_id: sg.id, user_id: userId })

    toast(`${form.name} 소모임이 생성되었습니다.`)
    setOpen(false)
    setForm({ name: '', description: '' })
    window.location.reload()
  }

  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}>
        <Plus className="w-4 h-4" />
        소모임 만들기
      </Button>

      <Modal open={open} onClose={() => setOpen(false)} title="소모임 만들기" size="sm">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="소모임 이름" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="예: 알고리즘 스터디" required />
          <Textarea label="소개" value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="소모임 설명 (선택)" rows={3} />
          <div className="flex gap-3">
            <Button type="button" variant="secondary" className="flex-1" onClick={() => setOpen(false)}>취소</Button>
            <Button type="submit" className="flex-1" loading={loading}>만들기</Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
