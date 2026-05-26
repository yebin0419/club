export type MemberRole = 'president' | 'executive' | 'treasurer' | 'member' | 'inactive' | 'alumni'
export type MemberStatus = 'pending' | 'approved' | 'rejected'
export type FeeType = 'income' | 'expense'
export type EventResponseType = 'yes' | 'no' | 'maybe'

export interface User {
  id: string
  email: string
  name: string
  student_id: string
  department: string
  phone: string
  is_president_candidate: boolean
  created_at: string
}

export interface Club {
  id: string
  name: string
  description: string | null
  category: string
  logo_url: string | null
  president_id: string | null
  created_at: string
  president?: User
  member_count?: number
}

export interface ClubMember {
  id: string
  club_id: string
  user_id: string
  role: MemberRole
  status: MemberStatus
  reject_reason: string | null
  created_at: string
  user?: User
  club?: Club
}

export interface Notice {
  id: string
  club_id: string
  subgroup_id: string | null
  author_id: string | null
  title: string
  content: string
  is_pinned: boolean
  created_at: string
  updated_at: string
  author?: User
  attachments?: NoticeAttachment[]
}

export interface NoticeAttachment {
  id: string
  notice_id: string
  file_url: string
  file_name: string
  file_size: number | null
  created_at: string
}

export interface Event {
  id: string
  club_id: string
  author_id: string | null
  title: string
  event_date: string
  location: string | null
  description: string | null
  created_at: string
  author?: User
  responses?: EventResponse[]
  my_response?: EventResponseType | null
  yes_count?: number
  no_count?: number
  maybe_count?: number
}

export interface EventResponse {
  id: string
  event_id: string
  user_id: string
  response: EventResponseType
  created_at: string
  user?: User
}

export interface FeeRecord {
  id: string
  club_id: string
  type: FeeType
  amount: number
  description: string
  receipt_url: string | null
  fee_date: string
  created_by: string | null
  created_at: string
  creator?: User
}

export interface FeePayment {
  id: string
  club_id: string
  user_id: string
  amount: number
  is_paid: boolean
  due_date: string | null
  paid_at: string | null
  created_at: string
  user?: User
}

export interface Archive {
  id: string
  club_id: string
  title: string
  description: string | null
  tags: string[]
  year: number
  created_by: string | null
  created_at: string
  creator?: User
  files?: ArchiveFile[]
}

export interface ArchiveFile {
  id: string
  archive_id: string
  file_url: string
  file_name: string
  file_type: string | null
  created_at: string
}

export interface Subgroup {
  id: string
  club_id: string
  name: string
  description: string | null
  created_by: string | null
  created_at: string
  member_count?: number
}

export interface SubgroupMember {
  id: string
  subgroup_id: string
  user_id: string
  joined_at: string
  user?: User
}

export interface Message {
  id: string
  subgroup_id: string
  user_id: string | null
  content: string | null
  file_url: string | null
  file_name: string | null
  created_at: string
  user?: User
}

export interface Notification {
  id: string
  user_id: string
  type: string
  content: string
  related_id: string | null
  related_type: string | null
  is_read: boolean
  created_at: string
}

export const CLUB_CATEGORIES = [
  '학술',
  '체육',
  '봉사',
  '문화예술',
  '종교',
  '취미',
  '기타',
] as const

export const ROLE_LABELS: Record<MemberRole, string> = {
  president: '회장',
  executive: '임원',
  treasurer: '총무',
  member: '일반 부원',
  inactive: '휴학생',
  alumni: '졸업생',
}

export const STATUS_LABELS: Record<MemberStatus, string> = {
  pending: '대기',
  approved: '승인',
  rejected: '거절',
}
