import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: '풀이 기록',
  description: '지금까지 풀었던 수학 문제와 풀이 기록을 확인하세요.',
  openGraph: {
    title: '풀이 기록 | 수학친구',
    description: '지금까지 풀었던 수학 문제와 풀이 기록을 확인하세요.',
  },
}

export default function HistoryLayout({ children }: { children: React.ReactNode }) {
  return children
}
