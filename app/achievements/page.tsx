'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import BottomNav from '@/components/BottomNav'
import AchievementCard from '@/components/AchievementCard'
import LevelBar from '@/components/LevelBar'
import StatsCard from '@/components/StatsCard'
import DailyStreak from '@/components/DailyStreak'
import { getGrade } from '@/lib/storage'
import { getStats, getLevelTitle } from '@/lib/gamification'
import { BADGES } from '@/lib/constants'

export default function AchievementsPage() {
  const router = useRouter()
  const [stats, setStats] = useState(getStats())

  useEffect(() => {
    const g = getGrade()
    if (!g) { router.replace('/profile'); return }
    setStats(getStats())
  }, [router])

  const earnedCount = stats.earnedBadges.length
  const totalCount = BADGES.length
  const title = getLevelTitle(stats.level)

  return (
    <div style={{ height: '100dvh', display: 'flex', flexDirection: 'column', paddingBottom: 60 }}>
      {/* 헤더 */}
      <header
        style={{
          padding: '14px 16px',
          background: 'var(--card)',
          borderBottom: '1px solid var(--border)',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h1 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text)' }}>🏆 배지 & 통계</h1>
          <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>
            {earnedCount}/{totalCount}
          </span>
        </div>
      </header>

      <div style={{ flex: 1, overflow: 'auto', padding: 16 }}>
        {/* 레벨 */}
        <div className="fade-in-up" style={{ marginBottom: 12 }}>
          <LevelBar stats={stats} />
        </div>

        {/* 스트릭 */}
        <div className="fade-in-up" style={{ marginBottom: 12 }}>
          <DailyStreak streak={stats.streak} />
        </div>

        {/* 통계 */}
        <div
          className="fade-in-up"
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap: 8,
            marginBottom: 16,
          }}
        >
          <StatsCard emoji="📝" label="풀은 문제" value={stats.totalSolved} />
          <StatsCard emoji="⚡" label="총 XP" value={stats.xp} color="var(--primary)" />
          <StatsCard emoji="✏️" label="연습 완료" value={stats.practiceCompleted} />
        </div>

        {/* 추가 통계 */}
        <div
          className="fade-in-up"
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 8,
            marginBottom: 16,
          }}
        >
          <StatsCard
            emoji="📸"
            label="사진 풀이"
            value={stats.photoSolved}
            sub="사진으로 풀은 문제"
          />
          <StatsCard
            emoji="⚡"
            label="번개 풀이"
            value={stats.speedSolve}
            sub="5분 이내 해결"
          />
        </div>

        {/* 배지 */}
        <div style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 10, color: 'var(--text)' }}>
            🎖️ 배지 컬렉션
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1fr',
              gap: 8,
            }}
          >
            {BADGES.map((badge) => (
              <AchievementCard
                key={badge.id}
                badge={badge}
                earned={stats.earnedBadges.includes(badge.id)}
              />
            ))}
          </div>
        </div>

        {/* 칭호 */}
        <div
          className="fade-in-up"
          style={{
            background: 'var(--card)',
            border: '1px solid var(--border)',
            borderRadius: 16,
            padding: 16,
            textAlign: 'center',
            marginBottom: 20,
          }}
        >
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>현재 칭호</div>
          <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--primary)' }}>
            ✨ {title}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
            레벨을 올려서 새로운 칭호를 획득하세요!
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  )
}
