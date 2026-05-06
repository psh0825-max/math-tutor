'use client'

interface Props {
  emoji: string
  label: string
  value: string | number
  sub?: string
  color?: string
}

export default function StatsCard({ emoji, label, value, sub, color }: Props) {
  return (
    <div
      style={{
        background: 'var(--card)',
        border: '1px solid var(--border)',
        borderRadius: 16,
        padding: '14px 12px',
        textAlign: 'center',
      }}
    >
      <div style={{ fontSize: 24, marginBottom: 4 }}>{emoji}</div>
      <div
        style={{
          fontSize: 22,
          fontWeight: 800,
          color: color || 'var(--text)',
          marginBottom: 2,
        }}
      >
        {value}
      </div>
      <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-sec)' }}>{label}</div>
      {sub && (
        <div style={{ fontSize: 9, color: 'var(--text-muted)', marginTop: 2 }}>{sub}</div>
      )}
    </div>
  )
}
