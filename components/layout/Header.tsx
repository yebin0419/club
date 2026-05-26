import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Users, LogOut, Search } from 'lucide-react'
import NotificationBell from '@/components/notifications/NotificationBell'
import LogoutButton from './LogoutButton'

export default async function Header() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: profile } = await supabase
    .from('users')
    .select('name')
    .eq('id', user!.id)
    .single()

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-2 font-bold text-brand-600">
          <Users className="w-5 h-5" />
          <span className="hidden sm:block">CNU Club</span>
        </Link>

        <Link
          href="/clubs"
          className="flex-1 max-w-xs mx-4 flex items-center gap-2 px-3 py-1.5 text-sm text-gray-400 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
        >
          <Search className="w-4 h-4" />
          <span>동아리 검색...</span>
        </Link>

        <div className="flex items-center gap-2">
          <NotificationBell userId={user!.id} />
          <span className="hidden sm:block text-sm text-gray-700 font-medium">
            {profile?.name}
          </span>
          <LogoutButton />
        </div>
      </div>
    </header>
  )
}
