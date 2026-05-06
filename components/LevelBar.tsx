'use client'
import { UserStats } from '@/lib/gamification'
import { getLevelProgress, getLevelTitle } from '@/lib/gamification'

interface Props {
  stats: UserStats
  compact?: boolean
}

export default function LevelBar({ stats, compact }: Props) {
  const progress = getLevelProgress(stats)
  const title = getLevelTitle(stats.level)

  if (compact) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div
          style={{
            width: 28,
            height: 28,
            borderRadius: '50%',
            background: 'var(--primary-gradient)',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 11,
            fontWeight: 800,
          }}
        >
          {stats.level}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ height: 6, background: 'var(--bg2)', borderRadius: 3, overflow: 'hidden' }}>
            <div
              style={{
                height: '100%',
                width: `${progress.percent}%`,
                background: 'var(--primary-gradient)',
                borderRadius: 3,
                transition: 'width 0.5s ease',
              }}
            />
          </div>
        </div>
        <span style={{ fontSize: 9, color: 'var(--text-muted)', fontWeight: 600 }}>
          {Math.floor(progress.percent)}%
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
        padding: '16px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              background: 'var(--primary-gradient)',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 14,
              fontWeight: 800,
              boxShadow: '0 2px 8px var(--primary-glow)',
            }}
          >
            {stats.level}
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>레벨 {stats.level}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{title}</div>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--primary)' }}>{stats.xp} XP</div>
        </div>
      </div>
      <div style={{ height: 8, background: 'var(--bg2)', borderRadius: 4, overflow: 'hidden' }}>
        <div
          style={{
            height: '100%',
            width: `${progress.percent}%`,
            background: 'var(--primary-gradient)',
            borderRadius: 4,
            transition: 'width 0.8s cubic-bezier(0.4,0,0.2,1)',
          }}
        />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
        <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>
          {progress.current} / {progress.next} XP
        </span>
        <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>
          다음 레벨까지 {progress.next - progress.current} XP
        </span>
      </div>
    </div>
  )
}
