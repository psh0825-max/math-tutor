'use client'

interface WeeklyHeatmapProps {
  data: { date: string; count: number }[]
}

const DAY_LABELS = ['월', '화', '수', '목', '금', '토', '일']

export default function WeeklyHeatmap({ data }: WeeklyHeatmapProps) {
  const maxCount = Math.max(...data.map((d) => d.count), 1)

  const getColor = (count: number): string => {
    if (count === 0) return 'var(--bg2)'
    const intensity = Math.min(count / maxCount, 1)
    if (intensity < 0.25) return 'rgba(99,102,241,0.15)'
    if (intensity < 0.5) return 'rgba(99,102,241,0.3)'
    if (intensity < 0.75) return 'rgba(99,102,241,0.5)'
    return 'rgba(99,102,241,0.8)'
  }

  const todayIdx = data.length - 1

  return (
    <div>
      <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-sec)', marginBottom: 10 }}>
        주간 학습 활동
      </div>
      <div style={{ display: 'flex', gap: 6, justifyContent: 'space-between' }}>
        {data.map((d, i) => {
          const dayOfWeek = new Date(d.date).getDay()
          const dayLabel = DAY_LABELS[(dayOfWeek + 6) % 7]
          const isToday = i === todayIdx

          return (
            <div key={d.date} style={{ flex: 1, textAlign: 'center' }}>
              <div
                style={{
                  width: '100%',
                  aspectRatio: '1',
                  maxWidth: 40,
                  borderRadius: 8,
                  background: getColor(d.count),
                  border: isToday ? '2px solid var(--primary)' : '1px solid transparent',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 11,
                  fontWeight: 700,
                  color: d.count > 0 ? (d.count / maxCount > 0.5 ? 'white' : 'var(--primary)') : 'var(--text-muted)',
                  margin: '0 auto 4px',
                  transition: 'all 0.2s',
                }}
              >
                {d.count > 0 ? d.count : ''}
              </div>
              <span
                style={{
                  fontSize: 9,
                  fontWeight: isToday ? 700 : 500,
                  color: isToday ? 'var(--primary)' : 'var(--text-muted)',
                }}
              >
                {dayLabel}
              </span>
            </div>
          )
        })}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 8, justifyContent: 'flex-end' }}>
        <span style={{ fontSize: 9, color: 'var(--text-muted)' }}>적음</span>
        {[0, 0.25, 0.5, 0.75, 1].map((level) => (
          <div
            key={level}
            style={{
              width: 10,
              height: 10,
              borderRadius: 3,
              background: level === 0 ? 'var(--bg2)' : `rgba(99,102,241,${level * 0.8})`,
            }}
          />
        ))}
        <span style={{ fontSize: 9, color: 'var(--text-muted)' }}>많음</span>
      </div>
    </div>
  )
}
