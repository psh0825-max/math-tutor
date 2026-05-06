import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: '개인정보처리방침',
  description: '수학친구 개인정보처리방침입니다.',
  openGraph: {
    title: '개인정보처리방침 | 수학친구',
    description: '수학친구 개인정보처리방침입니다.',
  },
}

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
  return children
}
