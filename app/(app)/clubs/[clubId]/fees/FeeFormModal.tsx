'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Modal from '@/components/ui/Modal'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { useToast } from '@/components/ui/Toast'
import { Plus, Receipt } from 'lucide-react'

interface Props { clubId: string; userId: string }

export default function FeeFormModal({ clubId, userId }: Props) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ type: 'income', description: '', amount: '', fee_date: new Date().toISOString().split('T')[0] })
  const [receipt, setReceipt] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const supabase = createClient()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.description || !form.amount) return
    setLoading(true)

    let receipt_url = null
    if (receipt) {
      const path = `${clubId}/${Date.now()}-${receipt.name}`
      const { data } = await supabase.storage.from('receipts').upload(path, receipt)
      if (data) {
        const { data: urlData } = supabase.storage.from('receipts').getPublicUrl(path)
        receipt_url = urlData.publicUrl
      }
    }

    const { error } = await supabase.from('fee_records').insert({
      club_id: clubId,
      type: form.type,
      description: form.description,
      amount: parseInt(form.amount),
      fee_date: form.fee_date,
      receipt_url,
      created_by: userId,
    })

    setLoading(false)
    if (error) { toast('저장 중 오류가 발생했습니다.', 'error'); return }
    toast('내역이 등록되었습니다.')
    setOpen(false)
    setForm({ type: 'income', description: '', amount: '', fee_date: new Date().toISOString().split('T')[0] })
    setReceipt(null)
    window.location.reload()
  }

  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}>
        <Plus className="w-4 h-4" />
        내역 등록
      </Button>

      <Modal open={open} onClose={() => setOpen(false)} title="회비 내역 등록">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <label className={`flex items-center justify-center gap-2 p-3 rounded-lg border-2 cursor-pointer transition text-sm font-medium ${form.type === 'income' ? 'border-green-500 bg-green-50 text-green-700' : 'border-gray-200 text-gray-500'}`}>
              <input type="radio" value="income" checked={form.type === 'income'} onChange={() => setForm(p => ({ ...p, type: 'income' }))} className="hidden" />
              수입
            </label>
            <label className={`flex items-center justify-center gap-2 p-3 rounded-lg border-2 cursor-pointer transition text-sm font-medium ${form.type === 'expense' ? 'border-red-500 bg-red-50 text-red-700' : 'border-gray-200 text-gray-500'}`}>
              <input type="radio" value="expense" checked={form.type === 'expense'} onChange={() => setForm(p => ({ ...p, type: 'expense' }))} className="hidden" />
              지출
            </label>
          </div>

          <Input label="항목명" value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="예: 3월 회비 수납" required />
          <Input label="금액 (원)" type="number" value={form.amount} onChange={e => setForm(p => ({ ...p, amount: e.target.value }))} placeholder="0" required />
          <Input label="날짜" type="date" value={form.fee_date} onChange={e => setForm(p => ({ ...p, fee_date: e.target.value }))} required />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">영수증 (선택)</label>
            <label className="btn-secondary cursor-pointer text-sm inline-flex items-center gap-2">
              <Receipt className="w-4 h-4" />
              {receipt ? receipt.name : '파일 선택'}
              <input type="file" accept="image/*,application/pdf" onChange={e => setReceipt(e.target.files?.[0] ?? null)} className="hidden" />
            </label>
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" className="flex-1" onClick={() => setOpen(false)}>취소</Button>
            <Button type="submit" className="flex-1" loading={loading}>등록</Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
