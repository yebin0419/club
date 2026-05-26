'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter, useParams } from 'next/navigation'
import Input, { Textarea } from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { useToast } from '@/components/ui/Toast'
import { Paperclip, X } from 'lucide-react'

export default function NewNoticePage() {
  const params = useParams()
  const clubId = params.clubId as string
  const [form, setForm] = useState({ title: '', content: '', is_pinned: false })
  const [files, setFiles] = useState<File[]>([])
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()
  const supabase = createClient()

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files) {
      setFiles(prev => [...prev, ...Array.from(e.target.files!)])
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.title.trim() || !form.content.trim()) return
    setLoading(true)

    const { data: { user } } = await supabase.auth.getUser()

    const { data: notice, error } = await supabase
      .from('notices')
      .insert({ ...form, club_id: clubId, author_id: user!.id })
      .select()
      .single()

    if (error || !notice) {
      toast('공지 작성 중 오류가 발생했습니다.', 'error')
      setLoading(false)
      return
    }

    // 파일 업로드
    for (const file of files) {
      const path = `${clubId}/${notice.id}/${Date.now()}-${file.name}`
      const { data: uploadData } = await supabase.storage
        .from('notice-attachments')
        .upload(path, file)
      if (uploadData) {
        const { data: urlData } = supabase.storage.from('notice-attachments').getPublicUrl(path)
        await supabase.from('notice_attachments').insert({
          notice_id: notice.id,
          file_url: urlData.publicUrl,
          file_name: file.name,
          file_size: file.size,
        })
      }
    }

    // 전체 부원 알림
    const { data: members } = await supabase
      .from('club_members')
      .select('user_id')
      .eq('club_id', clubId)
      .eq('status', 'approved')
      .neq('user_id', user!.id)

    if (members && members.length > 0) {
      await supabase.from('notifications').insert(
        members.map(m => ({
          user_id: m.user_id,
          type: 'notice',
          content: `새 공지: ${form.title}`,
          related_id: clubId,
          related_type: 'notice',
        }))
      )
    }

    toast('공지가 등록되었습니다.')
    router.push(`/clubs/${clubId}/notices`)
  }

  return (
    <div className="max-w-2xl">
      <h2 className="text-lg font-bold text-gray-900 mb-6">공지 작성</h2>

      <form onSubmit={handleSubmit} className="card p-6 space-y-4">
        <Input
          label="제목"
          value={form.title}
          onChange={e => setForm(prev => ({ ...prev, title: e.target.value }))}
          placeholder="공지 제목"
          required
        />

        <Textarea
          label="내용"
          value={form.content}
          onChange={e => setForm(prev => ({ ...prev, content: e.target.value }))}
          placeholder="공지 내용을 입력하세요"
          rows={8}
          required
        />

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={form.is_pinned}
            onChange={e => setForm(prev => ({ ...prev, is_pinned: e.target.checked }))}
            className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500"
          />
          <span className="text-sm font-medium text-gray-700">공지 상단 고정</span>
        </label>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">첨부파일</label>
          <label className="btn-secondary cursor-pointer text-sm inline-flex items-center gap-2">
            <Paperclip className="w-4 h-4" />
            파일 첨부
            <input type="file" multiple onChange={handleFileChange} className="hidden" />
          </label>
          {files.length > 0 && (
            <div className="mt-2 space-y-1">
              {files.map((f, i) => (
                <div key={i} className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 rounded-lg px-3 py-1.5">
                  <Paperclip className="w-3 h-3 text-gray-400" />
                  <span className="flex-1 truncate">{f.name}</span>
                  <button type="button" onClick={() => setFiles(prev => prev.filter((_, j) => j !== i))}>
                    <X className="w-3 h-3 text-gray-400 hover:text-red-500" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-3 pt-2">
          <Button type="button" variant="secondary" className="flex-1" onClick={() => router.back()}>
            취소
          </Button>
          <Button type="submit" className="flex-1" loading={loading}>
            등록
          </Button>
        </div>
      </form>
    </div>
  )
}
