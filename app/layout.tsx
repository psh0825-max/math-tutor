import type { Metadata, Viewport } from 'next'
import './globals.css'
import BusinessFooter from "@/components/BusinessFooter";

export const metadata: Metadata = {
  metadataBase: new URL('https://mathfriend.lightonpluslab.com'),
  title: {
    default: '수학친구 - AI 수학 튜터',
    template: '%s | 수학친구',
  },
  description: '수학 문제 사진을 찍으면 AI 선생님이 1:1로 대화하며 풀이를 알려줍니다. 초등학생부터 수능까지, 게이미피케이션으로 재미있게 공부하세요!',
  keywords: ['수학', 'AI', '과외', '수학 풀이', '수학 앱', 'AI 튜터', '수학 공부', '수학친구', '수학 문제 풀이', '인공지능 수학'],
  authors: [{ name: '라이트온 플러스 랩', url: 'https://lightonpluslab.com' }],
  creator: '라이트온 플러스 랩',
  publisher: '라이트온 플러스 랩',
  openGraph: {
    title: '수학친구 - AI 수학 튜터',
    description: '사진 한 장이면 끝! AI 선생님이 1:1 대화로 수학 풀이를 도와줘요. 초등학생부터 수능까지.',
    type: 'website',
    locale: 'ko_KR',
    siteName: '수학친구',
    url: 'https://mathfriend.lightonpluslab.com',
  },
  twitter: {
    card: 'summary_large_image',
    title: '수학친구 - AI 수학 튜터',
    description: '사진 한 장이면 끝! AI 선생님이 1:1 대화로 수학 풀이를 도와줘요.',
  },
  manifest: '/manifest.json',
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
  category: 'education',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#0a0a14',
  colorScheme: 'dark light',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://cdn.jsdelivr.net" />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css"
        />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
        <link rel="apple-touch-icon" href="/icon-192.png" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var theme = localStorage.getItem('mt-theme') || 'dark';
                  if (theme === 'system') {
                    theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
                  }
                  document.documentElement.setAttribute('data-theme', theme);
                } catch(e) {}
              })();
            `,
          }}
        />
      </head>
      <body>
        <div className="app-container">
          <main className="app-main">
            {children}
            <BusinessFooter />
          </main>
        </div>
      </body>
    </html>
  )
}
