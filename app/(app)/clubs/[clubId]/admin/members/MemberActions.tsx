'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'
import { Check, X } from 'lucide-react'

interface Props {
  memberId: string
  userId: string
  clubId: string
  action: 'approve'
}

export default function MemberActions({ memberId, userId, clubId }: Props) {
  const [rejectOpen, setRejectOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const supabase = createClient()

  async function approve() {
    setLoading(true)
    await supabase.from('club_members').update({ status: 'approved' }).eq('id', memberId)
    await supabase.from('notifications').insert({
      user_id: userId,
      type: 'join_approved',
      content: '동아리 가입이 승인되었습니다.',
      related_id: clubId,
      related_type: 'member',
    })
    toast('가입을 승인했습니다.')
    setLoading(false)
    window.location.reload()
  }

  async function reject() {
    setLoading(true)
    await supabase.from('club_members').update({ status: 'rejected', reject_reason: reason }).eq('id', memberId)
    await supabase.from('notifications').insert({
      user_id: userId,
      type: 'join_rejected',
      content: `동아리 가입이 거절되었습니다.${reason ? ` 사유: ${reason}` : ''}`,
      related_id: clubId,
      related_type: 'member',
    })
    toast('가입을 거절했습니다.')
    setLoading(false)
    setRejectOpen(false)
    window.location.reload()
  }

  return (
    <>
      <div className="flex gap-2 shrink-0">
        <Button size="sm" loading={loading} onClick={approve}>
          <Check className="w-3.5 h-3.5" />
          승인
        </Button>
        <Button size="sm" variant="danger" onClick={() => setRejectOpen(true)}>
          <X className="w-3.5 h-3.5" />
          거절
        </Button>
      </div>

      <Modal open={rejectOpen} onClose={() => setRejectOpen(false)} title="가입 거절" size="sm">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">거절 사유 (선택)</label>
            <textarea
              value={reason}
              onChange={e => setReason(e.target.value)}
              placeholder="거절 사유를 입력하면 신청자에게 전달됩니다"
              className="input-base resize-none"
              rows={3}
            />
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={() => setRejectOpen(false)}>취소</Button>
            <Button variant="danger" className="flex-1" loading={loading} onClick={reject}>거절</Button>
          </div>
        </div>
      </Modal>
    </>
  )
}
