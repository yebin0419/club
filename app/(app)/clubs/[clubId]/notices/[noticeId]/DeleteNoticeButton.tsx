'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import { Trash2 } from 'lucide-react'
import { useToast } from '@/components/ui/Toast'

interface Props { noticeId: string; clubId: string }

export default function DeleteNoticeButton({ noticeId, clubId }: Props) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()
  const supabase = createClient()

  async function handleDelete() {
    setLoading(true)
    await supabase.from('notices').delete().eq('id', noticeId)
    toast('공지가 삭제되었습니다.')
    router.push(`/clubs/${clubId}/notices`)
    router.refresh()
  }

  return (
    <>
      <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
        <Trash2 className="w-4 h-4 text-red-400" />
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} title="공지 삭제" size="sm">
        <p className="text-sm text-gray-600 mb-6">이 공지를 삭제하시겠습니까? 첨부파일도 함께 삭제됩니다.</p>
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={() => setOpen(false)}>취소</Button>
          <Button variant="danger" className="flex-1" loading={loading} onClick={handleDelete}>삭제</Button>
        </div>
      </Modal>
    </>
  )
}
