import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Archive, Plus, Tag } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import EmptyState from '@/components/ui/EmptyState'
import Badge from '@/components/ui/Badge'

interface Props { params: Promise<{ clubId: string }> }

export default async function ArchivePage({ params }: Props) {
  const { clubId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [{ data: archives }, { data: membership }] = await Promise.all([
    supabase
      .from('archives')
      .select('*, creator:users(name), files:archive_files(id, file_url, file_type)')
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

  const years = Array.from(new Set(archives?.map(a => a.year) ?? [])).sort((a, b) => b - a)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">아카이브</h2>
        {isExecutive && (
          <Link href={`/clubs/${clubId}/archive/new`}>
            <button className="btn-primary gap-1.5 text-sm px-3 py-1.5">
              <Plus className="w-4 h-4" />
              업로드
            </button>
          </Link>
        )}
      </div>

      {!archives || archives.length === 0 ? (
        <EmptyState icon={Archive} title="아카이브가 비어있습니다" description="사진, 영상, 문서 등 활동 기록을 업로드하세요" />
      ) : (
        years.map(year => {
          const items = archives.filter(a => a.year === year)
          return (
            <div key={year}>
              <h3 className="text-sm font-semibold text-gray-500 mb-3">{year}년</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {items.map(archive => {
                  const thumbFile = archive.files?.find((f: any) => f.file_type?.startsWith('image/'))
                  return (
                    <div key={archive.id} className="card overflow-hidden hover:shadow-md transition">
                      {thumbFile ? (
                        <img src={thumbFile.file_url} alt={archive.title} className="w-full h-40 object-cover" />
                      ) : (
                        <div className="w-full h-40 bg-gray-100 flex items-center justify-center">
                          <Archive className="w-10 h-10 text-gray-300" />
                        </div>
                      )}
                      <div className="p-4">
                        <h4 className="font-semibold text-gray-900 truncate">{archive.title}</h4>
                        {archive.description && (
                          <p className="text-xs text-gray-500 mt-1 line-clamp-2">{archive.description}</p>
                        )}
                        <div className="flex flex-wrap gap-1 mt-2">
                          {archive.tags?.map((tag: string) => (
                            <Badge key={tag} variant="gray" className="text-[10px]">{tag}</Badge>
                          ))}
                        </div>
                        <div className="flex items-center justify-between mt-3 text-xs text-gray-400">
                          <span>{archive.creator?.name}</span>
                          <span>{formatDate(archive.created_at)}</span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })
      )}
    </div>
  )
}
