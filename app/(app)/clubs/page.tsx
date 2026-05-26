import { createClient } from '@/lib/supabase/server'
import ClubSearchClient from './ClubSearchClient'

export default async function ClubsPage() {
  const supabase = await createClient()

  const { data: clubs } = await supabase
    .from('clubs')
    .select('*, president:users(name), member_count:club_members(count)')
    .order('created_at', { ascending: false })

  const { data: { user } } = await supabase.auth.getUser()
  const { data: profile } = await supabase
    .from('users')
    .select('is_president_candidate')
    .eq('id', user!.id)
    .single()

  const { data: myMemberships } = await supabase
    .from('club_members')
    .select('club_id, status')
    .eq('user_id', user!.id)

  return (
    <ClubSearchClient
      clubs={clubs ?? []}
      myMemberships={myMemberships ?? []}
      canCreate={profile?.is_president_candidate ?? false}
      userId={user!.id}
    />
  )
}
