'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import Modal from '@/components/ui/Modal'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { useToast } from '@/components/ui/Toast'

interface Props {
  club: { id: string; name: string }
  userId: string
  onClose: () => void
}

export default function JoinModal({ club, userId, onClose }: Props) {
  const [form, setForm] = useState({ name: '', phone: '', department: '', student_id: '' })
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const supabase = createClient()

  useEffect(() => {
    supabase.from('users').select('name, phone, department, student_id')
      .eq('id', userId).single()
      .then(({ data }) => { if (data) setForm(data) })
  }, [userId])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    const { error } = await supabase.from('club_members').upsert({
      club_id: club.id,
      user_id: userId,
      status: 'pending',
      role: 'member',
    }, { onConflict: 'club_id,user_id' })

    setLoading(false)
    if (error) {
      toast('가입 신청 중 오류가 발생했습니다.', 'error')
      return
    }
    toast(`${club.name} 가입 신청이 완료되었습니다.`)
    onClose()
    window.location.reload()
  }

  return (
    <Modal open onClose={onClose} title={`${club.name} 가입 신청`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Input label="이름" value={form.name} readOnly className="bg-gray-50" />
          <Input label="학번" value={form.student_id} readOnly className="bg-gray-50" />
        </div>
        <Input label="학과" value={form.department} readOnly className="bg-gray-50" />
        <Input label="연락처" value={form.phone} readOnly className="bg-gray-50" />

        <p className="text-xs text-gray-500 bg-gray-50 rounded-lg p-3">
          가입 신청 후 동아리 회장의 승인을 기다려주세요.
        </p>

        <div className="flex gap-3 pt-2">
          <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>
            취소
          </Button>
          <Button type="submit" className="flex-1" loading={loading}>
            신청하기
          </Button>
        </div>
      </form>
    </Modal>
  )
}
