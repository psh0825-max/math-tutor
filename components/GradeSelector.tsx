'use client'
import { GRADES, GradeId } from '@/lib/constants'

interface Props {
  value: string
  onChange: (grade: GradeId) => void
  compact?: boolean
}

export default function GradeSelector({ value, onChange, compact }: Props) {
  if (compact) {
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {GRADES.map((g) => (
          <button
            key={g.id}
            onClick={() => onChange(g.id)}
            style={{
              padding: '6px 12px',
              borderRadius: 20,
              border: value === g.id ? '2px solid var(--primary)' : '1.5px solid var(--border)',
              background: value === g.id ? 'var(--primary-light)' : 'var(--card)',
              color: value === g.id ? 'var(--primary)' : 'var(--text)',
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            {g.emoji} {g.label}
          </button>
        ))}
      </div>
    )
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, width: '100%', maxWidth: 320 }}>
      {GRADES.map((g) => (
        <button
          key={g.id}
          onClick={() => onChange(g.id)}
          style={{
            background: value === g.id ? 'var(--primary-light)' : 'var(--card)',
            border: value === g.id ? '2px solid var(--primary)' : '1.5px solid var(--border)',
            borderRadius: 16,
            padding: '16px 12px',
            cursor: 'pointer',
            textAlign: 'center',
            transition: 'all 0.2s',
          }}
        >
          <div style={{ fontSize: 28, marginBottom: 4 }}>{g.emoji}</div>
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>{g.label}</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{g.desc}</div>
        </button>
      ))}
    </div>
  )
}
