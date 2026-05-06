import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: '학습 진도',
  description: '학습 진도와 정답률을 확인하고 취약 단원을 파악하세요.',
  openGraph: {
    title: '학습 진도 | 수학친구',
    description: '학습 진도와 정답률을 확인하고 취약 단원을 파악하세요.',
  },
}

export default function ProgressLayout({ children }: { children: React.ReactNode }) {
  return children
}
