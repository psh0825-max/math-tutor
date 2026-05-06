import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: '사진으로 풀기',
  description: '수학 문제 사진을 찍으면 AI가 단계별로 풀이를 알려줍니다. 초등 수학부터 수능 수학까지.',
  openGraph: {
    title: '사진으로 풀기 | 수학친구',
    description: '수학 문제 사진을 찍으면 AI가 단계별로 풀이를 알려줍니다.',
  },
}

export default function SolveLayout({ children }: { children: React.ReactNode }) {
  return children
}
