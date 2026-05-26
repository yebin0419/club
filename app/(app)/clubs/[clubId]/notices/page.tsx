import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Pin, Plus, Paperclip } from 'lucide-react'
import { formatRelative } from '@/lib/utils'
import EmptyState from '@/components/ui/EmptyState'
import { Bell } from 'lucide-react'

interface Props { params: Promise<{ clubId: string }> }

export default async function NoticesPage({ params }: Props) {
  const { clubId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [{ data: notices }, { data: membership }] = await Promise.all([
    supabase
      .from('notices')
      .select('*, author:users(name), attachments:notice_attachments(id)')
      .eq('club_id', clubId)
      .is('subgroup_id', null)
      .order('is_pinned', { ascending: false })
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
        <h2 className="text-lg font-bold text-gray-900">공지사항</h2>
        {isExecutive && (
          <Link href={`/clubs/${clubId}/notices/new`}>
            <button className="btn-primary gap-1.5 text-sm px-3 py-1.5">
              <Plus className="w-4 h-4" />
              공지 작성
            </button>
          </Link>
        )}
      </div>

      {!notices || notices.length === 0 ? (
        <EmptyState icon={Bell} title="공지사항이 없습니다" description="아직 작성된 공지가 없습니다" />
      ) : (
        <div className="space-y-2">
          {notices.map((notice: any) => (
            <Link
              key={notice.id}
              href={`/clubs/${clubId}/notices/${notice.id}`}
              className="card p-4 flex items-start gap-3 hover:shadow-md transition group block"
            >
              {notice.is_pinned && (
                <Pin className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  {notice.is_pinned && (
                    <span className="text-xs text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full font-medium">고정</span>
                  )}
                  <h3 className="text-sm font-semibold text-gray-900 group-hover:text-brand-600 transition truncate">
                    {notice.title}
                  </h3>
                </div>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs text-gray-400">{notice.author?.name}</span>
                  <span className="text-xs text-gray-400">{formatRelative(notice.created_at)}</span>
                  {notice.attachments?.length > 0 && (
                    <span className="flex items-center gap-1 text-xs text-gray-400">
                      <Paperclip className="w-3 h-3" />
                      {notice.attachments.length}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
