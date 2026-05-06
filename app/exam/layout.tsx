import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: '모의고사',
  description: '실전처럼 시간 제한 모의고사를 풀어보세요. AI가 채점하고 취약점을 분석해줍니다.',
  openGraph: {
    title: '모의고사 | 수학친구',
    description: '실전처럼 시간 제한 모의고사를 풀어보세요.',
  },
}

export default function ExamLayout({ children }: { children: React.ReactNode }) {
  return children
}
