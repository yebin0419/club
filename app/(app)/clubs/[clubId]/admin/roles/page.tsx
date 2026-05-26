import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ROLE_LABELS, MemberRole } from '@/types'
import RoleSelector from './RoleSelector'

interface Props { params: Promise<{ clubId: string }> }

export default async function RolesAdminPage({ params }: Props) {
  const { clubId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: myRole } = await supabase
    .from('club_members')
    .select('role')
    .eq('club_id', clubId)
    .eq('user_id', user!.id)
    .single()

  if (myRole?.role !== 'president') redirect(`/clubs/${clubId}/notices`)

  const { data: members } = await supabase
    .from('club_members')
    .select('*, user:users(name, student_id, department)')
    .eq('club_id', clubId)
    .eq('status', 'approved')
    .neq('role', 'president')
    .order('created_at', { ascending: true })

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-gray-900">역할 관리</h2>
      <p className="text-sm text-gray-500">부원의 역할을 지정하여 권한을 관리할 수 있습니다.</p>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left px-4 py-2.5 text-xs text-gray-500 font-medium">이름</th>
              <th className="text-left px-4 py-2.5 text-xs text-gray-500 font-medium hidden sm:table-cell">학번</th>
              <th className="text-left px-4 py-2.5 text-xs text-gray-500 font-medium hidden sm:table-cell">학과</th>
              <th className="text-left px-4 py-2.5 text-xs text-gray-500 font-medium">현재 역할</th>
              <th className="text-left px-4 py-2.5 text-xs text-gray-500 font-medium">변경</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {members?.map((m: any) => (
              <tr key={m.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{m.user?.name}</td>
                <td className="px-4 py-3 text-gray-500 hidden sm:table-cell">{m.user?.student_id}</td>
                <td className="px-4 py-3 text-gray-500 hidden sm:table-cell">{m.user?.department}</td>
                <td className="px-4 py-3">
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                    {ROLE_LABELS[m.role as MemberRole]}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <RoleSelector memberId={m.id} currentRole={m.role} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
