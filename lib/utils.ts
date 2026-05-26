import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, formatDistanceToNow } from 'date-fns'
import { ko } from 'date-fns/locale/ko'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date) {
  return format(new Date(date), 'yyyy.MM.dd', { locale: ko })
}

export function formatDateTime(date: string | Date) {
  return format(new Date(date), 'yyyy.MM.dd HH:mm', { locale: ko })
}

export function formatRelative(date: string | Date) {
  return formatDistanceToNow(new Date(date), { addSuffix: true, locale: ko })
}

export function formatCurrency(amount: number) {
  return amount.toLocaleString('ko-KR') + '원'
}

export function getInitials(name: string) {
  return name.charAt(0)
}

export function isChungbukEmail(email: string) {
  return email.endsWith('@chungbuk.ac.kr')
}
