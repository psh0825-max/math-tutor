import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'AI 선생님과 대화',
  description: 'AI 선생님과 1:1 대화로 수학 문제를 풀어보세요. 모르는 부분은 질문하면 친절하게 설명해줍니다.',
  openGraph: {
    title: 'AI 선생님과 대화 | 수학친구',
    description: 'AI 선생님과 1:1 대화로 수학 문제를 풀어보세요.',
  },
}

export default function LearnLayout({ children }: { children: React.ReactNode }) {
  return children
}
