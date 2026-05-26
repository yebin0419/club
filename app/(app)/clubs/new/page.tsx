'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Input, { Textarea } from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { CLUB_CATEGORIES } from '@/types'
import { useToast } from '@/components/ui/Toast'
import { Upload } from 'lucide-react'

export default function NewClubPage() {
  const [form, setForm] = useState({ name: '', description: '', category: '학술' })
  const [logo, setLogo] = useState<File | null>(null)
  const [preview, setPreview] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()
  const supabase = createClient()

  function handleLogoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setLogo(file)
    setPreview(URL.createObjectURL(file))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim()) return
    setLoading(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    let logo_url = null
    if (logo) {
      const ext = logo.name.split('.').pop()
      const path = `${user.id}/${Date.now()}.${ext}`
      const { data: uploadData } = await supabase.storage.from('logos').upload(path, logo, { upsert: true })
      if (uploadData) {
        const { data: urlData } = supabase.storage.from('logos').getPublicUrl(path)
        logo_url = urlData.publicUrl
      }
    }

    const { data: club, error } = await supabase
      .from('clubs')
      .insert({ ...form, president_id: user.id, logo_url })
      .select()
      .single()

    if (error || !club) {
      toast('동아리 생성 중 오류가 발생했습니다.', 'error')
      setLoading(false)
      return
    }

    await supabase.from('club_members').insert({
      club_id: club.id,
      user_id: user.id,
      role: 'president',
      status: 'approved',
    })

    toast(`${club.name} 동아리가 개설되었습니다!`)
    router.push(`/clubs/${club.id}/notices`)
  }

  return (
    <div className="max-w-xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">동아리 개설</h1>

      <form onSubmit={handleSubmit} className="card p-6 space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">로고 이미지</label>
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-xl border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden bg-gray-50">
              {preview
                ? <img src={preview} className="w-full h-full object-cover" alt="" />
                : <Upload className="w-6 h-6 text-gray-400" />
              }
            </div>
            <label className="btn-secondary cursor-pointer text-sm">
              이미지 선택
              <input type="file" accept="image/*" onChange={handleLogoChange} className="hidden" />
            </label>
          </div>
        </div>

        <Input
          label="동아리명"
          value={form.name}
          onChange={e => setForm(prev => ({ ...prev, name: e.target.value }))}
          placeholder="동아리 이름을 입력하세요"
          required
        />

        <div className="space-y-1">
          <label className="block text-sm font-medium text-gray-700">카테고리</label>
          <select
            value={form.category}
            onChange={e => setForm(prev => ({ ...prev, category: e.target.value }))}
            className="input-base"
          >
            {CLUB_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <Textarea
          label="동아리 소개"
          value={form.description}
          onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))}
          placeholder="동아리를 소개해주세요"
          rows={4}
        />

        <div className="flex gap-3 pt-2">
          <Button type="button" variant="secondary" className="flex-1" onClick={() => router.back()}>
            취소
          </Button>
          <Button type="submit" className="flex-1" loading={loading}>
            동아리 개설
          </Button>
        </div>
      </form>
    </div>
  )
}
