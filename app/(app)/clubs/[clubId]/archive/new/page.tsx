'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter, useParams } from 'next/navigation'
import Input, { Textarea } from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { useToast } from '@/components/ui/Toast'
import { Upload, X } from 'lucide-react'

export default function NewArchivePage() {
  const params = useParams()
  const clubId = params.clubId as string
  const [form, setForm] = useState({ title: '', description: '', year: new Date().getFullYear().toString(), tagInput: '' })
  const [tags, setTags] = useState<string[]>([])
  const [files, setFiles] = useState<File[]>([])
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()
  const supabase = createClient()

  function addTag(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && form.tagInput.trim()) {
      e.preventDefault()
      if (!tags.includes(form.tagInput.trim())) {
        setTags(prev => [...prev, form.tagInput.trim()])
      }
      setForm(prev => ({ ...prev, tagInput: '' }))
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    const { data: { user } } = await supabase.auth.getUser()

    const { data: archive, error } = await supabase
      .from('archives')
      .insert({
        club_id: clubId,
        title: form.title,
        description: form.description,
        year: parseInt(form.year),
        tags,
        created_by: user!.id,
      })
      .select()
      .single()

    if (error || !archive) { toast('업로드 실패', 'error'); setLoading(false); return }

    for (const file of files) {
      const path = `${clubId}/${archive.id}/${Date.now()}-${file.name}`
      const { data } = await supabase.storage.from('archives').upload(path, file)
      if (data) {
        const { data: urlData } = supabase.storage.from('archives').getPublicUrl(path)
        await supabase.from('archive_files').insert({
          archive_id: archive.id,
          file_url: urlData.publicUrl,
          file_name: file.name,
          file_type: file.type,
        })
      }
    }

    toast('아카이브가 업로드되었습니다.')
    router.push(`/clubs/${clubId}/archive`)
  }

  return (
    <div className="max-w-xl">
      <h2 className="text-lg font-bold text-gray-900 mb-6">아카이브 업로드</h2>

      <form onSubmit={handleSubmit} className="card p-6 space-y-4">
        <Input label="제목" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} required />
        <div className="grid grid-cols-2 gap-3">
          <Input label="연도" type="number" value={form.year} onChange={e => setForm(p => ({ ...p, year: e.target.value }))} required />
        </div>
        <Textarea label="설명" value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} rows={3} />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">태그</label>
          <input
            value={form.tagInput}
            onChange={e => setForm(p => ({ ...p, tagInput: e.target.value }))}
            onKeyDown={addTag}
            placeholder="태그 입력 후 Enter"
            className="input-base"
          />
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {tags.map(t => (
                <span key={t} className="flex items-center gap-1 bg-brand-100 text-brand-700 text-xs px-2 py-1 rounded-full">
                  {t}
                  <button type="button" onClick={() => setTags(p => p.filter(x => x !== t))}>
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">파일 업로드</label>
          <label className="flex flex-col items-center justify-center w-full h-28 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:bg-gray-50 transition">
            <Upload className="w-6 h-6 text-gray-400 mb-1" />
            <span className="text-sm text-gray-500">클릭하여 파일 선택 (복수 선택 가능)</span>
            <input type="file" multiple onChange={e => setFiles(prev => [...prev, ...Array.from(e.target.files ?? [])])} className="hidden" />
          </label>
          {files.length > 0 && (
            <div className="mt-2 space-y-1">
              {files.map((f, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-gray-600 bg-gray-50 px-3 py-1.5 rounded-lg">
                  <span className="flex-1 truncate">{f.name}</span>
                  <button type="button" onClick={() => setFiles(p => p.filter((_, j) => j !== i))}>
                    <X className="w-3 h-3 text-gray-400" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-3 pt-2">
          <Button type="button" variant="secondary" className="flex-1" onClick={() => router.back()}>취소</Button>
          <Button type="submit" className="flex-1" loading={loading}>업로드</Button>
        </div>
      </form>
    </div>
  )
}
