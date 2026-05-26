import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { formatDateTime } from '@/lib/utils'
import { Pin, Paperclip, Download, Trash2, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import DeleteNoticeButton from './DeleteNoticeButton'

interface Props { params: Promise<{ clubId: string; noticeId: string }> }

export default async function NoticeDetailPage({ params }: Props) {
  const { clubId, noticeId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [{ data: notice }, { data: membership }] = await Promise.all([
    supabase
      .from('notices')
      .select('*, author:users(name), attachments:notice_attachments(*)')
      .eq('id', noticeId)
      .single(),
    supabase
      .from('club_members')
      .select('role')
      .eq('club_id', clubId)
      .eq('user_id', user!.id)
      .single(),
  ])

  if (!notice) notFound()

  const canDelete = notice.author_id === user!.id ||
    ['president', 'executive'].includes(membership?.role ?? '')

  return (
    <div className="max-w-2xl space-y-6">
      <Link href={`/clubs/${clubId}/notices`} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
        <ArrowLeft className="w-4 h-4" />
        공지 목록
      </Link>

      <div className="card p-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              {notice.is_pinned && (
                <span className="flex items-center gap-1 text-xs text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full">
                  <Pin className="w-3 h-3" />
                  고정
                </span>
              )}
            </div>
            <h1 className="text-xl font-bold text-gray-900">{notice.title}</h1>
            <div className="flex items-center gap-3 mt-2 text-sm text-gray-400">
              <span>{notice.author?.name}</span>
              <span>{formatDateTime(notice.created_at)}</span>
            </div>
          </div>
          {canDelete && (
            <DeleteNoticeButton noticeId={noticeId} clubId={clubId} />
          )}
        </div>

        <hr className="my-4" />

        <div className="prose prose-sm max-w-none text-gray-800 whitespace-pre-wrap leading-relaxed">
          {notice.content}
        </div>

        {notice.attachments && notice.attachments.length > 0 && (
          <div className="mt-6 pt-4 border-t">
            <p className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
              <Paperclip className="w-4 h-4" />
              첨부파일 ({notice.attachments.length})
            </p>
            <div className="space-y-2">
              {notice.attachments.map((att: any) => (
                <a
                  key={att.id}
                  href={att.file_url}
                  download={att.file_name}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition text-sm text-gray-700"
                >
                  <Download className="w-4 h-4 text-gray-400" />
                  <span className="flex-1 truncate">{att.file_name}</span>
                  {att.file_size && (
                    <span className="text-xs text-gray-400">
                      {(att.file_size / 1024).toFixed(1)}KB
                    </span>
                  )}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
