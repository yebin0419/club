'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Modal from '@/components/ui/Modal'
import Button from '@/components/ui/Button'
import { useToast } from '@/components/ui/Toast'
import { UserPlus } from 'lucide-react'

interface Props {
  subgroupId: string
  clubId: string
  currentMembers: any[]
}

export default function InviteMemberModal({ subgroupId, clubId, currentMembers }: Props) {
  const [open, setOpen] = useState(false)
  const [clubMembers, setClubMembers] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const supabase = createClient()

  async function loadClubMembers() {
    const currentIds = currentMembers.map(m => m.user_id)
    const { data } = await supabase
      .from('club_members')
      .select('user_id, user:users(name, student_id)')
      .eq('club_id', clubId)
      .eq('status', 'approved')
      .not('user_id', 'in', `(${currentIds.join(',')})`)
    setClubMembers(data ?? [])
  }

  async function invite(userId: string, name: string) {
    setLoading(true)
    const { error } = await supabase
      .from('subgroup_members')
      .insert({ subgroup_id: subgroupId, user_id: userId })
    setLoading(false)
    if (error) { toast('초대 실패', 'error'); return }
    toast(`${name}님이 초대되었습니다.`)
    setClubMembers(prev => prev.filter(m => m.user_id !== userId))
  }

  return (
    <>
      <Button size="sm" variant="secondary" onClick={() => { setOpen(true); loadClubMembers() }}>
        <UserPlus className="w-4 h-4" />
        초대
      </Button>

      <Modal open={open} onClose={() => setOpen(false)} title="멤버 초대" size="sm">
        {clubMembers.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-4">초대할 수 있는 멤버가 없습니다</p>
        ) : (
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {clubMembers.map((m: any) => (
              <div key={m.user_id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                <div>
                  <p className="text-sm font-medium">{m.user?.name}</p>
                  <p className="text-xs text-gray-400">{m.user?.student_id}</p>
                </div>
                <Button size="sm" loading={loading} onClick={() => invite(m.user_id, m.user?.name)}>
                  초대
                </Button>
              </div>
            ))}
          </div>
        )}
        <Button variant="secondary" className="w-full mt-4" onClick={() => setOpen(false)}>닫기</Button>
      </Modal>
    </>
  )
}
