import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: '내 프로필',
  description: '학습 프로필을 설정하고 학년별 맞춤 학습을 시작하세요.',
  openGraph: {
    title: '내 프로필 | 수학친구',
    description: '학습 프로필을 설정하고 학년별 맞춤 학습을 시작하세요.',
  },
}

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  return children
}
