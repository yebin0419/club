import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'CNU Club - 충북대 동아리',
  description: '충북대학교 동아리 커뮤니티 플랫폼',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  )
}
