'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Search, Plus, Users } from 'lucide-react'
import { CLUB_CATEGORIES } from '@/types'
import JoinModal from '@/components/clubs/JoinModal'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'

interface Props {
  clubs: any[]
  myMemberships: { club_id: string; status: string }[]
  canCreate: boolean
  userId: string
}

export default function ClubSearchClient({ clubs, myMemberships, canCreate, userId }: Props) {
  const [keyword, setKeyword] = useState('')
  const [category, setCategory] = useState('')
  const [joinTarget, setJoinTarget] = useState<any>(null)

  const membershipMap = Object.fromEntries(myMemberships.map(m => [m.club_id, m.status]))

  const filtered = clubs.filter(c => {
    const matchesKeyword = !keyword || c.name.includes(keyword) || c.description?.includes(keyword)
    const matchesCategory = !category || c.category === category
    return matchesKeyword && matchesCategory
  })

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">동아리 찾기</h1>
          {canCreate && (
            <Link href="/clubs/new">
              <Button size="sm">
                <Plus className="w-4 h-4" />
                동아리 개설
              </Button>
            </Link>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={keyword}
              onChange={e => setKeyword(e.target.value)}
              placeholder="동아리명으로 검색..."
              className="input-base pl-9"
            />
          </div>
          <select
            value={category}
            onChange={e => setCategory(e.target.value)}
            className="input-base sm:w-40"
          >
            <option value="">전체 카테고리</option>
            {CLUB_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-16">
            <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">검색 결과가 없습니다</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map(club => {
              const status = membershipMap[club.id]
              return (
                <div key={club.id} className="card p-5 flex flex-col gap-3 hover:shadow-md transition">
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-xl bg-brand-100 flex items-center justify-center text-brand-700 font-bold text-lg shrink-0 overflow-hidden">
                      {club.logo_url
                        ? <img src={club.logo_url} className="w-full h-full object-cover" alt="" />
                        : club.name.charAt(0)
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 truncate">{club.name}</h3>
                      <Badge variant="gray" className="mt-1">{club.category}</Badge>
                    </div>
                  </div>

                  {club.description && (
                    <p className="text-sm text-gray-600 line-clamp-2">{club.description}</p>
                  )}

                  <div className="flex items-center justify-between mt-auto">
                    <span className="text-xs text-gray-400 flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {club.member_count?.[0]?.count ?? 0}명
                    </span>

                    {status === 'approved' ? (
                      <Link href={`/clubs/${club.id}/notices`}>
                        <Button size="sm" variant="secondary">바로가기</Button>
                      </Link>
                    ) : status === 'pending' ? (
                      <Button size="sm" variant="secondary" disabled>승인 대기중</Button>
                    ) : status === 'rejected' ? (
                      <Button size="sm" variant="danger" onClick={() => setJoinTarget(club)}>재신청</Button>
                    ) : (
                      <Button size="sm" onClick={() => setJoinTarget(club)}>가입 신청</Button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {joinTarget && (
        <JoinModal
          club={joinTarget}
          userId={userId}
          onClose={() => setJoinTarget(null)}
        />
      )}
    </>
  )
}
