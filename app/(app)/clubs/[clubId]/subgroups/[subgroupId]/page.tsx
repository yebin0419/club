import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import ChatRoom from '@/components/chat/ChatRoom'
import InviteMemberModal from './InviteMemberModal'

interface Props { params: Promise<{ clubId: string; subgroupId: string }> }

export default async function SubgroupChatPage({ params }: Props) {
  const { clubId, subgroupId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [{ data: subgroup }, { data: membership }, { data: messages }, { data: members }] = await Promise.all([
    supabase.from('subgroups').select('*').eq('id', subgroupId).single(),
    supabase.from('subgroup_members').select('*').eq('subgroup_id', subgroupId).eq('user_id', user!.id).single(),
    supabase
      .from('messages')
      .select('*, user:users(name)')
      .eq('subgroup_id', subgroupId)
      .order('created_at', { ascending: true })
      .limit(100),
    supabase
      .from('subgroup_members')
      .select('*, user:users(name, student_id)')
      .eq('subgroup_id', subgroupId),
  ])

  if (!membership) redirect(`/clubs/${clubId}/subgroups`)

  const { data: clubMembership } = await supabase
    .from('club_members')
    .select('role')
    .eq('club_id', clubId)
    .eq('user_id', user!.id)
    .single()

  const isExecutive = ['president', 'executive'].includes(clubMembership?.role ?? '')

  return (
    <div className="flex flex-col" style={{ height: 'calc(100vh - 220px)' }}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-bold text-gray-900">{subgroup?.name}</h2>
          {subgroup?.description && <p className="text-sm text-gray-500">{subgroup.description}</p>}
        </div>
        {isExecutive && (
          <InviteMemberModal subgroupId={subgroupId} clubId={clubId} currentMembers={members ?? []} />
        )}
      </div>

      <ChatRoom
        subgroupId={subgroupId}
        userId={user!.id}
        initialMessages={messages ?? []}
        userName={user!.email ?? ''}
      />
    </div>
  )
}
