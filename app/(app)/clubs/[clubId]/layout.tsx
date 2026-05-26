import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import ClubNav from '@/components/layout/ClubNav'
import { MemberRole } from '@/types'

interface Props {
  children: React.ReactNode
  params: Promise<{ clubId: string }>
}

export default async function ClubLayout({ children, params }: Props) {
  const { clubId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: club } = await supabase
    .from('clubs')
    .select('*')
    .eq('id', clubId)
    .single()

  if (!club) redirect('/clubs')

  const { data: membership } = await supabase
    .from('club_members')
    .select('role, status')
    .eq('club_id', clubId)
    .eq('user_id', user!.id)
    .single()

  const isApproved = membership?.status === 'approved'
  const role = isApproved ? membership.role as MemberRole : null

  return (
    <div className="-mt-6 -mx-4">
      {/* 동아리 헤더 */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-5 flex items-center gap-4">
          <div className="w-14 h-14 rounded-xl bg-brand-100 flex items-center justify-center text-brand-700 font-bold text-xl shrink-0 overflow-hidden">
            {club.logo_url
              ? <img src={club.logo_url} className="w-full h-full object-cover" alt="" />
              : club.name.charAt(0)
            }
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">{club.name}</h1>
            {club.description && (
              <p className="text-sm text-gray-500 line-clamp-1 mt-0.5">{club.description}</p>
            )}
          </div>
        </div>
        {isApproved && <ClubNav clubId={clubId} role={role} />}
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">
        {isApproved ? (
          children
        ) : (
          <div className="text-center py-20">
            <p className="text-gray-500 text-lg font-medium">가입 승인 후 이용 가능합니다</p>
            {membership?.status === 'pending' && (
              <p className="text-sm text-gray-400 mt-2">현재 가입 신청이 검토 중입니다</p>
            )}
            {membership?.status === 'rejected' && (
              <p className="text-sm text-red-400 mt-2">가입이 거절되었습니다</p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
