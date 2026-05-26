import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { formatDateTime } from '@/lib/utils'
import { Calendar, MapPin, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import EventResponseButtons from './EventResponseButtons'

interface Props { params: Promise<{ clubId: string; eventId: string }> }

export default async function EventDetailPage({ params }: Props) {
  const { clubId, eventId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [{ data: event }, { data: membership }] = await Promise.all([
    supabase
      .from('events')
      .select('*, author:users(name), responses:event_responses(*, user:users(name))')
      .eq('id', eventId)
      .single(),
    supabase
      .from('club_members')
      .select('role')
      .eq('club_id', clubId)
      .eq('user_id', user!.id)
      .single(),
  ])

  if (!event) notFound()

  const isExecutive = ['president', 'executive'].includes(membership?.role ?? '')
  const myResponse = event.responses?.find((r: any) => r.user_id === user!.id)?.response ?? null
  const yes = event.responses?.filter((r: any) => r.response === 'yes') ?? []
  const no = event.responses?.filter((r: any) => r.response === 'no') ?? []
  const maybe = event.responses?.filter((r: any) => r.response === 'maybe') ?? []

  return (
    <div className="max-w-2xl space-y-6">
      <Link href={`/clubs/${clubId}/events`} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
        <ArrowLeft className="w-4 h-4" />
        행사 목록
      </Link>

      <div className="card p-6 space-y-4">
        <h1 className="text-xl font-bold text-gray-900">{event.title}</h1>

        <div className="space-y-2 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-400" />
            {formatDateTime(event.event_date)}
          </div>
          {event.location && (
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-gray-400" />
              {event.location}
            </div>
          )}
        </div>

        {event.description && (
          <p className="text-sm text-gray-700 whitespace-pre-wrap pt-2 border-t">{event.description}</p>
        )}

        <div className="bg-gray-50 rounded-xl p-4">
          <p className="text-sm font-medium text-gray-700 mb-3">참여 여부를 알려주세요</p>
          <EventResponseButtons
            eventId={eventId}
            userId={user!.id}
            currentResponse={myResponse}
          />
        </div>

        {/* 응답 현황 (임원 전용) */}
        {isExecutive && (
          <div className="pt-4 border-t">
            <p className="text-sm font-semibold text-gray-700 mb-3">
              응답 현황 — 참여 {yes.length} / 불참 {no.length} / 미정 {maybe.length}
            </p>
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: '참여', list: yes, color: 'text-green-600 bg-green-50' },
                { label: '불참', list: no, color: 'text-red-600 bg-red-50' },
                { label: '미정', list: maybe, color: 'text-yellow-600 bg-yellow-50' },
              ].map(({ label, list, color }) => (
                <div key={label} className={`rounded-lg p-3 ${color}`}>
                  <p className="text-xs font-semibold mb-2">{label} ({list.length})</p>
                  <div className="space-y-1">
                    {list.map((r: any) => (
                      <p key={r.id} className="text-xs">{r.user?.name}</p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
