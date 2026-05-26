import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Calendar, MapPin, Plus } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import EmptyState from '@/components/ui/EmptyState'
import Badge from '@/components/ui/Badge'

interface Props { params: Promise<{ clubId: string }> }

export default async function EventsPage({ params }: Props) {
  const { clubId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [{ data: events }, { data: membership }] = await Promise.all([
    supabase
      .from('events')
      .select(`*, author:users(name), responses:event_responses(response, user_id)`)
      .eq('club_id', clubId)
      .order('event_date', { ascending: true }),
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
        <h2 className="text-lg font-bold text-gray-900">행사 수요조사</h2>
        {isExecutive && (
          <Link href={`/clubs/${clubId}/events/new`}>
            <button className="btn-primary gap-1.5 text-sm px-3 py-1.5">
              <Plus className="w-4 h-4" />
              행사 등록
            </button>
          </Link>
        )}
      </div>

      {!events || events.length === 0 ? (
        <EmptyState icon={Calendar} title="등록된 행사가 없습니다" />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {events.map((event: any) => {
            const myResp = event.responses?.find((r: any) => r.user_id === user!.id)?.response
            const yes = event.responses?.filter((r: any) => r.response === 'yes').length ?? 0
            const no = event.responses?.filter((r: any) => r.response === 'no').length ?? 0
            const maybe = event.responses?.filter((r: any) => r.response === 'maybe').length ?? 0
            const isPast = new Date(event.event_date) < new Date()

            return (
              <Link
                key={event.id}
                href={`/clubs/${clubId}/events/${event.id}`}
                className="card p-5 hover:shadow-md transition"
              >
                <div className="flex items-start justify-between gap-2 mb-3">
                  <h3 className="font-semibold text-gray-900 line-clamp-2">{event.title}</h3>
                  {isPast ? (
                    <Badge variant="gray">종료</Badge>
                  ) : myResp === 'yes' ? (
                    <Badge variant="success">참여</Badge>
                  ) : myResp === 'no' ? (
                    <Badge variant="danger">불참</Badge>
                  ) : myResp === 'maybe' ? (
                    <Badge variant="warning">미정</Badge>
                  ) : (
                    <Badge variant="info">응답 전</Badge>
                  )}
                </div>

                <div className="space-y-1 text-sm text-gray-500">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatDate(event.event_date)}
                  </div>
                  {event.location && (
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5" />
                      {event.location}
                    </div>
                  )}
                </div>

                <div className="flex gap-3 mt-3 pt-3 border-t text-xs">
                  <span className="text-green-600">참여 {yes}</span>
                  <span className="text-red-500">불참 {no}</span>
                  <span className="text-yellow-600">미정 {maybe}</span>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
