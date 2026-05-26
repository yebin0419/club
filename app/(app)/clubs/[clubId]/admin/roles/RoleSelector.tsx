'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { ROLE_LABELS, MemberRole } from '@/types'
import { useToast } from '@/components/ui/Toast'

const roleOptions: MemberRole[] = ['executive', 'treasurer', 'member', 'inactive', 'alumni']

interface Props { memberId: string; currentRole: MemberRole }

export default function RoleSelector({ memberId, currentRole }: Props) {
  const [role, setRole] = useState<MemberRole>(currentRole)
  const [saving, setSaving] = useState(false)
  const { toast } = useToast()
  const supabase = createClient()

  async function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const newRole = e.target.value as MemberRole
    setSaving(true)
    const { error } = await supabase
      .from('club_members')
      .update({ role: newRole })
      .eq('id', memberId)
    setSaving(false)
    if (error) { toast('변경 실패', 'error'); return }
    setRole(newRole)
    toast('역할이 변경되었습니다.')
  }

  return (
    <select
      value={role}
      onChange={handleChange}
      disabled={saving}
      className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-brand-500 disabled:opacity-50 bg-white"
    >
      {roleOptions.map(r => (
        <option key={r} value={r}>{ROLE_LABELS[r]}</option>
      ))}
    </select>
  )
}
