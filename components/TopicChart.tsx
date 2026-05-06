'use client'
import { useRouter } from 'next/navigation'

interface TopicChartProps {
  data: { topic: string; correct: number; total: number }[]
  grade: string
}

export default function TopicChart({ data, grade }: TopicChartProps) {
  const router = useRouter()

  if (data.length === 0) return null

  return (
    <div>
      <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-sec)', marginBottom: 12 }}>
        단원별 정답률
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {data.map((item) => {
          const percent = item.total > 0 ? Math.round((item.correct / item.total) * 100) : 0
          const isWeak = percent < 60 && item.total >= 3
          const barColor = isWeak
            ? 'var(--red)'
            : percent >= 80
            ? 'var(--green)'
            : 'var(--primary)'

          return (
            <div key={item.topic}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 4,
                }}
              >
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: isWeak ? 'var(--red)' : 'var(--text)',
                  }}
                >
                  {item.topic}
                  {isWeak && (
                    <span style={{ fontSize: 10, marginLeft: 4 }}>⚠️</span>
                  )}
                </span>
                <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>
                  {percent}% ({item.correct}/{item.total})
                </span>
              </div>
              <div
                style={{
                  height: 8,
                  background: 'var(--bg2)',
                  borderRadius: 4,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${percent}%`,
                    background: barColor,
                    borderRadius: 4,
                    transition: 'width 0.8s ease',
                  }}
                />
              </div>
              {isWeak && (
                <button
                  onClick={() => router.push('/practice')}
                  style={{
                    marginTop: 4,
                    fontSize: 10,
                    fontWeight: 600,
                    color: 'var(--primary)',
                    background: 'var(--primary-light)',
                    border: 'none',
                    borderRadius: 8,
                    padding: '4px 10px',
                    cursor: 'pointer',
                    minHeight: 28,
                  }}
                >
                  이 단원 연습하기 →
                </button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
