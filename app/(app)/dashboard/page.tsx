import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Plus, Users, Bell, ChevronRight } from 'lucide-react'
import { ROLE_LABELS } from '@/types'
import { formatRelative } from '@/lib/utils'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [{ data: profile }, { data: myClubs }, { data: recentNotices }] = await Promise.all([
    supabase.from('users').select('*').eq('id', user!.id).single(),
    supabase
      .from('club_members')
      .select('*, club:clubs(*)')
      .eq('user_id', user!.id)
      .eq('status', 'approved')
      .order('created_at', { ascending: false }),
    supabase
      .from('notices')
      .select('*, club:clubs(name), author:users(name)')
      .in(
        'club_id',
        (await supabase
          .from('club_members')
          .select('club_id')
          .eq('user_id', user!.id)
          .eq('status', 'approved')
        ).data?.map(m => m.club_id) ?? []
      )
      .order('created_at', { ascending: false })
      .limit(5),
  ])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">안녕하세요, {profile?.name}님 👋</h1>
          <p className="text-sm text-gray-500 mt-1">{profile?.department} · {profile?.student_id}</p>
        </div>
        {profile?.is_president_candidate && (
          <Link
            href="/clubs/new"
            className="btn-primary gap-2"
          >
            <Plus className="w-4 h-4" />
            동아리 개설
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 내 동아리 */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900 flex items-center gap-2">
              <Users className="w-4 h-4 text-brand-600" />
              내 동아리
            </h2>
            <Link href="/clubs" className="text-xs text-brand-600 hover:underline">
              더 찾아보기
            </Link>
          </div>

          {!myClubs || myClubs.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-sm text-gray-500 mb-3">아직 가입한 동아리가 없습니다</p>
              <Link href="/clubs" className="btn-primary text-xs px-3 py-1.5">
                동아리 찾기
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {myClubs.map((m: any) => (
                <Link
                  key={m.id}
                  href={`/clubs/${m.club_id}/notices`}
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition group"
                >
                  <div className="w-9 h-9 rounded-lg bg-brand-100 flex items-center justify-center text-brand-700 font-bold text-sm shrink-0">
                    {m.club?.logo_url ? (
                      <img src={m.club.logo_url} className="w-9 h-9 rounded-lg object-cover" alt="" />
                    ) : (
                      m.club?.name?.charAt(0)
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{m.club?.name}</p>
                    <p className="text-xs text-gray-500">{ROLE_LABELS[m.role as keyof typeof ROLE_LABELS]}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-gray-600 transition" />
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* 최근 공지 */}
        <div className="card p-6">
          <h2 className="font-semibold text-gray-900 flex items-center gap-2 mb-4">
            <Bell className="w-4 h-4 text-brand-600" />
            최근 공지
          </h2>

          {!recentNotices || recentNotices.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-8">새로운 공지가 없습니다</p>
          ) : (
            <div className="space-y-3">
              {recentNotices.map((n: any) => (
                <Link
                  key={n.id}
                  href={`/clubs/${n.club_id}/notices/${n.id}`}
                  className="block p-3 rounded-lg hover:bg-gray-50 transition"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-medium text-brand-600 bg-brand-50 px-2 py-0.5 rounded-full">
                      {n.club?.name}
                    </span>
                    {n.is_pinned && (
                      <span className="text-xs text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full">고정</span>
                    )}
                  </div>
                  <p className="text-sm font-medium text-gray-900 truncate">{n.title}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{formatRelative(n.created_at)}</p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
