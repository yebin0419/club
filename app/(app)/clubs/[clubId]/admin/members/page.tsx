import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { formatDate } from '@/lib/utils'
import Badge from '@/components/ui/Badge'
import MemberActions from './MemberActions'
import { Users } from 'lucide-react'

interface Props { params: Promise<{ clubId: string }> }

export default async function MembersAdminPage({ params }: Props) {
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

  const { data: pending } = await supabase
    .from('club_members')
    .select('*, user:users(name, student_id, department, phone)')
    .eq('club_id', clubId)
    .eq('status', 'pending')
    .order('created_at', { ascending: true })

  const { data: approved } = await supabase
    .from('club_members')
    .select('*, user:users(name, student_id, department, phone)')
    .eq('club_id', clubId)
    .eq('status', 'approved')
    .neq('role', 'president')
    .order('created_at', { ascending: true })

  return (
    <div className="space-y-8">
      <h2 className="text-lg font-bold text-gray-900">가입 관리</h2>

      {/* 신청 대기 */}
      <div>
        <h3 className="text-sm font-semibold text-gray-600 mb-3 flex items-center gap-2">
          신청 대기
          {pending && pending.length > 0 && (
            <span className="bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
              {pending.length}
            </span>
          )}
        </h3>

        {!pending || pending.length === 0 ? (
          <p className="text-sm text-gray-400 py-4 text-center bg-gray-50 rounded-xl">대기 중인 신청이 없습니다</p>
        ) : (
          <div className="space-y-3">
            {pending.map((m: any) => (
              <div key={m.id} className="card p-4 flex items-center gap-4">
                <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm">
                  <div>
                    <p className="text-xs text-gray-400">이름</p>
                    <p className="font-medium">{m.user?.name}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">학번</p>
                    <p>{m.user?.student_id}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">학과</p>
                    <p>{m.user?.department}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">연락처</p>
                    <p>{m.user?.phone}</p>
                  </div>
                </div>
                <MemberActions memberId={m.id} userId={m.user_id} clubId={clubId} action="approve" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 승인된 부원 */}
      <div>
        <h3 className="text-sm font-semibold text-gray-600 mb-3">현재 부원 ({approved?.length ?? 0}명)</h3>
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-2.5 text-xs text-gray-500 font-medium">이름</th>
                <th className="text-left px-4 py-2.5 text-xs text-gray-500 font-medium">학번</th>
                <th className="text-left px-4 py-2.5 text-xs text-gray-500 font-medium hidden sm:table-cell">학과</th>
                <th className="text-left px-4 py-2.5 text-xs text-gray-500 font-medium">가입일</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {approved?.map((m: any) => (
                <tr key={m.id} className="hover:bg-gray-50">
                  <td className="px-4 py-2.5 font-medium">{m.user?.name}</td>
                  <td className="px-4 py-2.5 text-gray-500">{m.user?.student_id}</td>
                  <td className="px-4 py-2.5 text-gray-500 hidden sm:table-cell">{m.user?.department}</td>
                  <td className="px-4 py-2.5 text-gray-400">{formatDate(m.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
