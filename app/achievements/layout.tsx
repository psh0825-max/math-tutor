import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: '업적',
  description: '학습 업적과 배지를 확인하세요. 꾸준히 공부하면 더 많은 보상을 받을 수 있어요.',
  openGraph: {
    title: '업적 | 수학친구',
    description: '학습 업적과 배지를 확인하세요.',
  },
}

export default function AchievementsLayout({ children }: { children: React.ReactNode }) {
  return children
}
