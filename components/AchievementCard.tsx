'use client'
import { BadgeDef } from '@/lib/constants'

interface Props {
  badge: BadgeDef
  earned: boolean
  isNew?: boolean
}

export default function AchievementCard({ badge, earned, isNew }: Props) {
  return (
    <div
      className={isNew ? 'scale-in' : ''}
      style={{
        background: earned ? 'var(--card)' : 'var(--bg2)',
        border: isNew ? '2px solid var(--accent)' : '1px solid var(--border)',
        borderRadius: 16,
        padding: '14px 12px',
        textAlign: 'center',
        opacity: earned ? 1 : 0.4,
        transition: 'all 0.3s',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {isNew && (
        <div
          style={{
            position: 'absolute',
            top: 6,
            right: 6,
            background: 'var(--accent)',
            color: 'white',
            fontSize: 8,
            fontWeight: 700,
            padding: '2px 6px',
            borderRadius: 8,
          }}
        >
          NEW!
        </div>
      )}
      {badge.img ? (
        <img src={badge.img} alt={badge.title} style={{ width: 48, height: 48, objectFit: 'contain', marginBottom: 6, filter: earned ? 'none' : 'grayscale(1) opacity(0.5)', borderRadius: 8 }} />
      ) : (
        <div style={{ fontSize: 32, marginBottom: 6, filter: earned ? 'none' : 'grayscale(1)' }}>{badge.emoji}</div>
      )}
      <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 2, color: 'var(--text)' }}>
        {badge.title}
      </div>
      <div style={{ fontSize: 10, color: 'var(--text-muted)', lineHeight: 1.4 }}>
        {badge.description}
      </div>
      {earned && (
        <div style={{ marginTop: 6, fontSize: 9, color: 'var(--green)', fontWeight: 600 }}>
          ✅ 획득 완료
        </div>
      )}
    </div>
  )
}

// 배지 획득 알림 팝업
export function BadgePopup({ badge, onClose }: { badge: BadgeDef; onClose: () => void }) {
  return (
    <div
      className="fade-in"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(0,0,0,0.5)',
        backdropFilter: 'blur(4px)',
      }}
      onClick={onClose}
    >
      <div
        className="scale-in"
        style={{
          background: 'var(--card)',
          borderRadius: 24,
          padding: '32px 28px',
          textAlign: 'center',
          maxWidth: 280,
          boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ fontSize: 14, color: 'var(--accent)', fontWeight: 700, marginBottom: 12 }}>
          🎉 배지 획득!
        </div>
        {badge.img ? (
          <img src={badge.img} alt={badge.title} style={{ width: 80, height: 80, objectFit: 'contain', marginBottom: 12, animation: 'float 2s ease-in-out infinite', borderRadius: 16 }} />
        ) : (
          <div style={{ fontSize: 56, marginBottom: 12, animation: 'float 2s ease-in-out infinite' }}>{badge.emoji}</div>
        )}
        <div style={{ fontSize: 18, fontWeight: 800, marginBottom: 6, color: 'var(--text)' }}>
          {badge.title}
        </div>
        <div style={{ fontSize: 13, color: 'var(--text-sec)', marginBottom: 20, lineHeight: 1.5 }}>
          {badge.description}
        </div>
        <button
          onClick={onClose}
          style={{
            background: 'var(--primary-gradient)',
            color: 'white',
            border: 'none',
            borderRadius: 12,
            padding: '12px 32px',
            fontSize: 14,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          좋아요! 🎊
        </button>
      </div>
    </div>
  )
}
