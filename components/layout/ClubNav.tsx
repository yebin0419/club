'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { MemberRole } from '@/types'
import { Bell, Calendar, Archive, DollarSign, Users, MessageSquare, Settings } from 'lucide-react'

interface ClubNavProps {
  clubId: string
  role: MemberRole | null
}

export default function ClubNav({ clubId, role }: ClubNavProps) {
  const pathname = usePathname()
  const base = `/clubs/${clubId}`

  const isExecutive = role === 'president' || role === 'executive'
  const isPresident = role === 'president'

  const tabs = [
    { href: `${base}/notices`, label: '공지', icon: Bell },
    { href: `${base}/events`, label: '행사', icon: Calendar },
    { href: `${base}/fees`, label: '회비', icon: DollarSign },
    { href: `${base}/archive`, label: '아카이브', icon: Archive },
    { href: `${base}/subgroups`, label: '소모임', icon: MessageSquare },
    ...(isPresident ? [
      { href: `${base}/admin/members`, label: '가입 관리', icon: Users },
      { href: `${base}/admin/roles`, label: '역할 관리', icon: Settings },
    ] : []),
  ]

  return (
    <nav className="border-b border-gray-200 bg-white">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex gap-0 overflow-x-auto scrollbar-hide">
          {tabs.map(({ href, label, icon: Icon }) => {
            const active = pathname.startsWith(href)
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  'flex items-center gap-1.5 px-4 py-3 text-sm font-medium border-b-2 transition whitespace-nowrap',
                  active
                    ? 'border-brand-600 text-brand-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                )}
              >
                <Icon className="w-4 h-4" />
                {label}
              </Link>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
