import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { MessageSquare, Plus, Users } from 'lucide-react'
import EmptyState from '@/components/ui/EmptyState'
import CreateSubgroupModal from './CreateSubgroupModal'

interface Props { params: Promise<{ clubId: string }> }

export default async function SubgroupsPage({ params }: Props) {
  const { clubId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [{ data: subgroups }, { data: membership }] = await Promise.all([
    supabase
      .from('subgroups')
      .select('*, members:subgroup_members(user_id)')
      .eq('club_id', clubId)
      .order('created_at', { ascending: false }),
    supabase
      .from('club_members')
      .select('role')
      .eq('club_id', clubId)
      .eq('user_id', user!.id)
      .single(),
  ])

  const isExecutive = ['president', 'executive'].includes(membership?.role ?? '')

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">소모임 / TF</h2>
        {isExecutive && <CreateSubgroupModal clubId={clubId} userId={user!.id} />}
      </div>

      {!subgroups || subgroups.length === 0 ? (
        <EmptyState icon={MessageSquare} title="소모임이 없습니다" description="스터디, 프로젝트 팀 등 하위 그룹을 만들어보세요" />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {subgroups.map((sg: any) => {
            const isMember = sg.members?.some((m: any) => m.user_id === user!.id)
            return (
              <div key={sg.id} className="card p-5 hover:shadow-md transition">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="w-10 h-10 rounded-lg bg-brand-100 flex items-center justify-center">
                    <MessageSquare className="w-5 h-5 text-brand-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{sg.name}</h3>
                    {sg.description && (
                      <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{sg.description}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1 text-xs text-gray-400">
                    <Users className="w-3 h-3" />
                    {sg.members?.length ?? 0}명
                  </span>
                  {isMember ? (
                    <Link href={`/clubs/${clubId}/subgroups/${sg.id}`}>
                      <button className="btn-primary text-xs px-3 py-1.5">입장</button>
                    </Link>
                  ) : (
                    <span className="text-xs text-gray-400">초대 필요</span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
