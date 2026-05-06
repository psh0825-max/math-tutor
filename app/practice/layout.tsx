import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: '연습 문제',
  description: '학년과 단원별 수학 연습 문제를 풀어보세요. 난이도별 맞춤 문제로 실력을 키워요.',
  openGraph: {
    title: '연습 문제 | 수학친구',
    description: '학년과 단원별 수학 연습 문제를 풀어보세요.',
  },
}

export default function PracticeLayout({ children }: { children: React.ReactNode }) {
  return children
}
