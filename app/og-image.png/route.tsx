import { ImageResponse } from 'next/og'

export const runtime = 'edge'

export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 1200,
          height: 630,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #ecfdf5, #f0fdfa, #ecfeff)',
          fontFamily: 'sans-serif',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Background decorations */}
        <div
          style={{
            position: 'absolute',
            top: -60,
            right: -60,
            width: 300,
            height: 300,
            borderRadius: '50%',
            background: 'rgba(16, 185, 129, 0.1)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: -80,
            left: -80,
            width: 400,
            height: 400,
            borderRadius: '50%',
            background: 'rgba(6, 182, 212, 0.08)',
          }}
        />

        {/* Math symbols */}
        <div
          style={{
            position: 'absolute',
            top: 60,
            left: 80,
            fontSize: 48,
            opacity: 0.15,
            color: '#10B981',
            display: 'flex',
          }}
        >
          ∫
        </div>
        <div
          style={{
            position: 'absolute',
            top: 100,
            right: 120,
            fontSize: 40,
            opacity: 0.15,
            color: '#06B6D4',
            display: 'flex',
          }}
        >
          π
        </div>
        <div
          style={{
            position: 'absolute',
            bottom: 80,
            left: 200,
            fontSize: 44,
            opacity: 0.12,
            color: '#10B981',
            display: 'flex',
          }}
        >
          ∑
        </div>
        <div
          style={{
            position: 'absolute',
            bottom: 120,
            right: 180,
            fontSize: 36,
            opacity: 0.12,
            color: '#06B6D4',
            display: 'flex',
          }}
        >
          √
        </div>

        {/* Main content */}
        <div
          style={{
            fontSize: 72,
            marginBottom: 20,
            display: 'flex',
          }}
        >
          📸✨🤖
        </div>
        <div
          style={{
            fontSize: 56,
            fontWeight: 900,
            background: 'linear-gradient(135deg, #059669, #0891b2)',
            backgroundClip: 'text',
            color: 'transparent',
            marginBottom: 16,
            display: 'flex',
          }}
        >
          수학친구
        </div>
        <div
          style={{
            fontSize: 28,
            fontWeight: 600,
            color: '#374151',
            marginBottom: 8,
            display: 'flex',
          }}
        >
          사진 한 장이면 끝! AI 수학 과외
        </div>
        <div
          style={{
            fontSize: 20,
            color: '#6B7280',
            display: 'flex',
          }}
        >
          초등학생부터 수능까지 · Gemini AI 기반
        </div>

        {/* Bottom bar */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: 6,
            background: 'linear-gradient(90deg, #10B981, #06B6D4)',
            display: 'flex',
          }}
        />

        {/* Logo area */}
        <div
          style={{
            position: 'absolute',
            bottom: 24,
            right: 40,
            fontSize: 16,
            color: '#9CA3AF',
            fontWeight: 500,
            display: 'flex',
          }}
        >
          LightOn+ Lab
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  )
}
