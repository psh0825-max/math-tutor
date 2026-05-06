import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: '이용약관',
  description: '수학친구 이용약관입니다.',
  openGraph: {
    title: '이용약관 | 수학친구',
    description: '수학친구 이용약관입니다.',
  },
}

export default function TermsLayout({ children }: { children: React.ReactNode }) {
  return children
}
