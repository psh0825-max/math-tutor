import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: '오답 노트',
  description: '틀린 문제를 모아 복습하세요. 취약점을 파악하고 실력을 키워요.',
  openGraph: {
    title: '오답 노트 | 수학친구',
    description: '틀린 문제를 모아 복습하세요.',
  },
}

export default function WrongNotesLayout({ children }: { children: React.ReactNode }) {
  return children
}
