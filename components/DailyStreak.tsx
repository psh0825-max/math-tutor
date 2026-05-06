'use client'

interface Props {
  streak: number
  compact?: boolean
}

export default function DailyStreak({ streak, compact }: Props) {
  const days = ['월', '화', '수', '목', '금', '토', '일']
  const todayIdx = (new Date().getDay() + 6) % 7 // 월=0

  if (compact) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <span style={{ fontSize: 14 }}>🔥</span>
        <span style={{ fontSize: 12, fontWeight: 700, color: streak > 0 ? 'var(--orange)' : 'var(--text-muted)' }}>
          {streak}일
        </span>
      </div>
    )
  }

  return (
    <div
      style={{
        background: 'var(--card)',
        border: '1px solid var(--border)',
        borderRadius: 16,
        padding: '14px 16px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 20 }}>🔥</span>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>
              {streak}일 연속 출석
            </div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
              매일 학습해서 스트릭을 이어가요!
            </div>
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 4 }}>
        {days.map((d, i) => {
          const isActive = i <= todayIdx && streak > (todayIdx - i)
          const isToday = i === todayIdx
          return (
            <div key={d} style={{ textAlign: 'center', flex: 1 }}>
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  background: isActive
                    ? 'linear-gradient(135deg, #f59e0b, #ef4444)'
                    : 'var(--bg2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 4px',
                  border: isToday ? '2px solid var(--primary)' : 'none',
                  fontSize: 10,
                }}
              >
                {isActive ? '🔥' : ''}
              </div>
              <span
                style={{
                  fontSize: 9,
                  fontWeight: isToday ? 700 : 500,
                  color: isToday ? 'var(--primary)' : 'var(--text-muted)',
                }}
              >
                {d}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
