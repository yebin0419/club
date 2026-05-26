import { createClient } from '@/lib/supabase/server'
import { formatDate, formatCurrency } from '@/lib/utils'
import { Receipt, Plus, TrendingUp, TrendingDown } from 'lucide-react'
import EmptyState from '@/components/ui/EmptyState'
import FeeFormModal from './FeeFormModal'
import FeePaymentTable from './FeePaymentTable'

interface Props { params: Promise<{ clubId: string }> }

export default async function FeesPage({ params }: Props) {
  const { clubId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [{ data: records }, { data: payments }, { data: membership }] = await Promise.all([
    supabase
      .from('fee_records')
      .select('*, creator:users(name)')
      .eq('club_id', clubId)
      .order('fee_date', { ascending: false }),
    supabase
      .from('fee_payments')
      .select('*, user:users(name, student_id, department)')
      .eq('club_id', clubId)
      .order('created_at', { ascending: true }),
    supabase
      .from('club_members')
      .select('role')
      .eq('club_id', clubId)
      .eq('user_id', user!.id)
      .single(),
  ])

  const role = membership?.role ?? 'member'
  const canManage = ['president', 'treasurer'].includes(role)
  const canViewAll = ['president', 'executive', 'treasurer'].includes(role)

  const totalIncome = records?.filter(r => r.type === 'income').reduce((s, r) => s + r.amount, 0) ?? 0
  const totalExpense = records?.filter(r => r.type === 'expense').reduce((s, r) => s + r.amount, 0) ?? 0
  const balance = totalIncome - totalExpense

  const myPayment = payments?.find(p => p.user_id === user!.id)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">회비 관리</h2>
        {canManage && <FeeFormModal clubId={clubId} userId={user!.id} />}
      </div>

      {/* 잔액 요약 */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card p-4 text-center">
          <p className="text-xs text-gray-500 mb-1">총 수입</p>
          <p className="text-lg font-bold text-green-600">{formatCurrency(totalIncome)}</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-xs text-gray-500 mb-1">총 지출</p>
          <p className="text-lg font-bold text-red-500">{formatCurrency(totalExpense)}</p>
        </div>
        <div className="card p-4 text-center bg-brand-50 border-brand-200">
          <p className="text-xs text-brand-600 mb-1">현재 잔액</p>
          <p className="text-lg font-bold text-brand-700">{formatCurrency(balance)}</p>
        </div>
      </div>

      {/* 내 납부 현황 (일반 부원) */}
      {myPayment && (
        <div className={`card p-4 flex items-center gap-3 border-l-4 ${myPayment.is_paid ? 'border-l-green-500 bg-green-50' : 'border-l-red-400 bg-red-50'}`}>
          <div className="flex-1">
            <p className="text-sm font-medium">내 회비 납부 현황</p>
            <p className="text-xs text-gray-500 mt-0.5">
              {formatCurrency(myPayment.amount)}
              {myPayment.due_date && ` · 기한: ${formatDate(myPayment.due_date)}`}
            </p>
          </div>
          <span className={`text-sm font-semibold ${myPayment.is_paid ? 'text-green-600' : 'text-red-500'}`}>
            {myPayment.is_paid ? '납부 완료' : '미납'}
          </span>
        </div>
      )}

      {/* 납부 현황 테이블 (회장/총무) */}
      {canManage && payments && payments.length > 0 && (
        <FeePaymentTable payments={payments} clubId={clubId} />
      )}

      {/* 내역 리스트 */}
      <div>
        <h3 className="font-semibold text-gray-900 mb-3">수입/지출 내역</h3>
        {!records || records.length === 0 ? (
          <EmptyState icon={Receipt} title="내역이 없습니다" description="회비 수입/지출 내역을 등록하세요" />
        ) : (
          <div className="space-y-2">
            {records.map((record: any) => (
              <div key={record.id} className="card p-4 flex items-center gap-4">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${record.type === 'income' ? 'bg-green-100' : 'bg-red-100'}`}>
                  {record.type === 'income'
                    ? <TrendingUp className="w-4 h-4 text-green-600" />
                    : <TrendingDown className="w-4 h-4 text-red-500" />
                  }
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{record.description}</p>
                  <p className="text-xs text-gray-400">{formatDate(record.fee_date)} · {record.creator?.name}</p>
                </div>
                <div className="text-right">
                  <p className={`font-semibold ${record.type === 'income' ? 'text-green-600' : 'text-red-500'}`}>
                    {record.type === 'income' ? '+' : '-'}{formatCurrency(record.amount)}
                  </p>
                  {record.receipt_url && (
                    <a href={record.receipt_url} target="_blank" rel="noopener noreferrer" className="text-xs text-brand-600 hover:underline">
                      영수증
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
