'use client'

export const dynamic = 'force-dynamic'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { isChungbukEmail } from '@/lib/utils'
import { CheckCircle } from 'lucide-react'

export default function SignupPage() {
  const [form, setForm] = useState({
    name: '',
    student_id: '',
    department: '',
    phone: '',
    email: '',
    password: '',
    is_president_candidate: false,
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const supabase = createClient()

  function validate() {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = '이름을 입력하세요'
    if (!form.student_id.trim()) e.student_id = '학번을 입력하세요'
    if (!form.department.trim()) e.department = '학과를 입력하세요'
    if (!form.phone.trim()) e.phone = '연락처를 입력하세요'
    if (!isChungbukEmail(form.email)) e.email = '충북대 이메일(@chungbuk.ac.kr)을 사용해야 합니다'
    if (form.password.length < 8) e.password = '비밀번호는 8자 이상이어야 합니다'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)

    const { error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: {
          name: form.name,
          student_id: form.student_id,
          department: form.department,
          phone: form.phone,
          is_president_candidate: form.is_president_candidate,
        },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    })

    setLoading(false)
    if (error) {
      setErrors({ email: error.message })
      return
    }
    setDone(true)
  }

  if (done) {
    return (
      <div className="card p-8 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-8 h-8 text-green-600" />
        </div>
        <h2 className="text-xl font-bold mb-2">인증 메일을 확인하세요</h2>
        <p className="text-sm text-gray-600 mb-4">
          <span className="font-medium">{form.email}</span>로 인증 링크를 발송했습니다.
          <br />메일의 링크를 클릭해 가입을 완료하세요.
        </p>
        <Link href="/login" className="text-sm text-brand-600 hover:underline">
          로그인 페이지로 이동
        </Link>
      </div>
    )
  }

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(prev => ({ ...prev, [key]: e.target.value }))

  return (
    <div className="card p-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-2">회원가입</h2>
      <p className="text-sm text-gray-500 mb-6">충북대학교 이메일로 가입하세요</p>

      <form onSubmit={handleSignup} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Input label="이름" value={form.name} onChange={set('name')} placeholder="홍길동" error={errors.name} required />
          <Input label="학번" value={form.student_id} onChange={set('student_id')} placeholder="2024XXXXX" error={errors.student_id} required />
        </div>
        <Input label="학과" value={form.department} onChange={set('department')} placeholder="컴퓨터공학과" error={errors.department} required />
        <Input label="연락처" type="tel" value={form.phone} onChange={set('phone')} placeholder="010-0000-0000" error={errors.phone} required />
        <Input
          label="이메일"
          type="email"
          value={form.email}
          onChange={set('email')}
          placeholder="학번@chungbuk.ac.kr"
          error={errors.email}
          hint="충북대 이메일(@chungbuk.ac.kr)만 허용됩니다"
          required
        />
        <Input
          label="비밀번호"
          type="password"
          value={form.password}
          onChange={set('password')}
          placeholder="8자 이상"
          error={errors.password}
          required
        />

        <label className="flex items-start gap-3 p-3 rounded-lg border border-gray-200 cursor-pointer hover:bg-gray-50 transition">
          <input
            type="checkbox"
            checked={form.is_president_candidate}
            onChange={e => setForm(prev => ({ ...prev, is_president_candidate: e.target.checked }))}
            className="mt-0.5 w-4 h-4 rounded text-brand-600 focus:ring-brand-500"
          />
          <div>
            <p className="text-sm font-medium text-gray-900">회장입니다</p>
            <p className="text-xs text-gray-500">동아리를 직접 개설할 권한이 부여됩니다</p>
          </div>
        </label>

        <Button type="submit" className="w-full" loading={loading} size="lg">
          회원가입
        </Button>
      </form>

      <p className="text-center text-sm text-gray-500 mt-6">
        이미 계정이 있으신가요?{' '}
        <Link href="/login" className="text-brand-600 font-medium hover:underline">
          로그인
        </Link>
      </p>
    </div>
  )
}
