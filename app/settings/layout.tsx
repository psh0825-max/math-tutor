import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: '설정',
  description: '앱 설정을 변경하세요. 학년, 테마, 데이터 관리 등.',
  openGraph: {
    title: '설정 | 수학친구',
    description: '앱 설정을 변경하세요.',
  },
}

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return children
}
