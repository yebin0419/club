'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { formatCurrency } from '@/lib/utils'
import { useToast } from '@/components/ui/Toast'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import Input from '@/components/ui/Input'
import { Plus, Check, X } from 'lucide-react'

interface Props { payments: any[]; clubId: string }

export default function FeePaymentTable({ payments: initial, clubId }: Props) {
  const [payments, setPayments] = useState(initial)
  const [addOpen, setAddOpen] = useState(false)
  const [addForm, setAddForm] = useState({ user_id: '', amount: '', due_date: '' })
  const [members, setMembers] = useState<any[]>([])
  const { toast } = useToast()
  const supabase = createClient()

  async function loadMembers() {
    const { data } = await supabase
      .from('club_members')
      .select('user_id, user:users(id, name, student_id)')
      .eq('club_id', clubId)
      .eq('status', 'approved')
    setMembers(data ?? [])
  }

  async function togglePaid(id: string, current: boolean, userId: string) {
    const { error } = await supabase
      .from('fee_payments')
      .update({ is_paid: !current, paid_at: !current ? new Date().toISOString() : null })
      .eq('id', id)
    if (error) { toast('업데이트 실패', 'error'); return }
    setPayments(prev => prev.map(p => p.id === id ? { ...p, is_paid: !current } : p))

    if (!current) return

    // 미납자 알림
    await supabase.from('notifications').insert({
      user_id: userId,
      type: 'fee',
      content: '회비 미납 알림: 아직 회비를 납부하지 않으셨습니다.',
      related_type: 'fee',
    })
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    const { error } = await supabase.from('fee_payments').insert({
      club_id: clubId,
      user_id: addForm.user_id,
      amount: parseInt(addForm.amount),
      due_date: addForm.due_date || null,
      is_paid: false,
    })
    if (error) { toast('추가 실패', 'error'); return }
    toast('납부 대상이 추가되었습니다.')
    setAddOpen(false)
    window.location.reload()
  }

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b bg-gray-50">
        <h3 className="text-sm font-semibold text-gray-700">납부 현황</h3>
        <Button size="sm" variant="secondary" onClick={() => { setAddOpen(true); loadMembers() }}>
          <Plus className="w-3.5 h-3.5" />
          추가
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left px-4 py-2 text-xs text-gray-500 font-medium">이름</th>
              <th className="text-left px-4 py-2 text-xs text-gray-500 font-medium">학번</th>
              <th className="text-right px-4 py-2 text-xs text-gray-500 font-medium">금액</th>
              <th className="text-center px-4 py-2 text-xs text-gray-500 font-medium">납부</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {payments.map(p => (
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="px-4 py-2.5 font-medium">{p.user?.name}</td>
                <td className="px-4 py-2.5 text-gray-500">{p.user?.student_id}</td>
                <td className="px-4 py-2.5 text-right">{formatCurrency(p.amount)}</td>
                <td className="px-4 py-2.5 text-center">
                  <button
                    onClick={() => togglePaid(p.id, p.is_paid, p.user_id)}
                    className={`w-7 h-7 rounded-full flex items-center justify-center mx-auto transition ${p.is_paid ? 'bg-green-100 text-green-600 hover:bg-green-200' : 'bg-red-50 text-red-400 hover:bg-red-100'}`}
                  >
                    {p.is_paid ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="납부 대상 추가" size="sm">
        <form onSubmit={handleAdd} className="space-y-4">
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">부원 선택</label>
            <select value={addForm.user_id} onChange={e => setAddForm(p => ({ ...p, user_id: e.target.value }))} className="input-base" required>
              <option value="">선택하세요</option>
              {members.map((m: any) => (
                <option key={m.user_id} value={m.user_id}>{m.user?.name} ({m.user?.student_id})</option>
              ))}
            </select>
          </div>
          <Input label="금액 (원)" type="number" value={addForm.amount} onChange={e => setAddForm(p => ({ ...p, amount: e.target.value }))} required />
          <Input label="납부 기한" type="date" value={addForm.due_date} onChange={e => setAddForm(p => ({ ...p, due_date: e.target.value }))} />
          <div className="flex gap-3">
            <Button type="button" variant="secondary" className="flex-1" onClick={() => setAddOpen(false)}>취소</Button>
            <Button type="submit" className="flex-1">추가</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
