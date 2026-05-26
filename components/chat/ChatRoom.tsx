'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Message } from '@/types'
import { formatRelative } from '@/lib/utils'
import { Send, Paperclip, X } from 'lucide-react'

interface Props {
  subgroupId: string
  userId: string
  initialMessages: Message[]
  userName: string
}

export default function ChatRoom({ subgroupId, userId, initialMessages, userName }: Props) {
  const [messages, setMessages] = useState<Message[]>(initialMessages)
  const [input, setInput] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [sending, setSending] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const supabase = createClient()

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    const channel = supabase
      .channel(`chat:${subgroupId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `subgroup_id=eq.${subgroupId}`,
      }, async payload => {
        const { data: msg } = await supabase
          .from('messages')
          .select('*, user:users(name)')
          .eq('id', payload.new.id)
          .single()
        if (msg) setMessages(prev => [...prev, msg as Message])
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [subgroupId])

  async function handleSend(e: React.FormEvent) {
    e.preventDefault()
    if (!input.trim() && !file) return
    setSending(true)

    let file_url = null
    let file_name = null

    if (file) {
      const path = `${subgroupId}/${Date.now()}-${file.name}`
      const { data } = await supabase.storage.from('chat-files').upload(path, file)
      if (data) {
        const { data: urlData } = supabase.storage.from('chat-files').getPublicUrl(path)
        file_url = urlData.publicUrl
        file_name = file.name
      }
    }

    await supabase.from('messages').insert({
      subgroup_id: subgroupId,
      user_id: userId,
      content: input.trim() || null,
      file_url,
      file_name,
    })

    setInput('')
    setFile(null)
    setSending(false)
  }

  return (
    <div className="flex flex-col flex-1 card overflow-hidden">
      {/* 메시지 목록 */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && (
          <p className="text-center text-sm text-gray-400 py-8">아직 메시지가 없습니다. 첫 메시지를 보내보세요!</p>
        )}
        {messages.map((msg, i) => {
          const isMine = msg.user_id === userId
          const showName = !isMine && (i === 0 || messages[i - 1].user_id !== msg.user_id)
          return (
            <div key={msg.id} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
              {showName && !isMine && (
                <span className="text-xs text-gray-400 mb-1 ml-1">{(msg as any).user?.name}</span>
              )}
              <div className={`max-w-xs lg:max-w-md group`}>
                {msg.content && (
                  <div className={`px-4 py-2 rounded-2xl text-sm ${isMine
                    ? 'bg-brand-600 text-white rounded-br-sm'
                    : 'bg-gray-100 text-gray-900 rounded-bl-sm'
                  }`}>
                    {msg.content}
                  </div>
                )}
                {msg.file_url && (
                  <a
                    href={msg.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-sm mt-1 ${isMine ? 'bg-brand-500 text-white' : 'bg-gray-100 text-gray-700'}`}
                  >
                    <Paperclip className="w-3.5 h-3.5" />
                    {msg.file_name}
                  </a>
                )}
                <span className="text-[10px] text-gray-400 mt-1 block">
                  {formatRelative(msg.created_at)}
                </span>
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      {/* 입력창 */}
      <div className="border-t p-3">
        {file && (
          <div className="flex items-center gap-2 text-xs text-gray-600 bg-gray-100 rounded-lg px-3 py-2 mb-2">
            <Paperclip className="w-3.5 h-3.5 text-gray-400" />
            <span className="flex-1 truncate">{file.name}</span>
            <button onClick={() => setFile(null)}><X className="w-3.5 h-3.5 text-gray-400" /></button>
          </div>
        )}
        <form onSubmit={handleSend} className="flex items-center gap-2">
          <label className="p-2 rounded-lg hover:bg-gray-100 cursor-pointer transition">
            <Paperclip className="w-5 h-5 text-gray-400" />
            <input type="file" onChange={e => setFile(e.target.files?.[0] ?? null)} className="hidden" />
          </label>
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="메시지 입력..."
            className="flex-1 input-base"
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(e) } }}
          />
          <button
            type="submit"
            disabled={sending || (!input.trim() && !file)}
            className="p-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  )
}
