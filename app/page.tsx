'use client'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { getGrade, getProfile } from '@/lib/storage'
import { getStats } from '@/lib/gamification'
import { getProgress, getAccuracyRate, getWeakTopicsRecommendation, getConsecutiveDays, getLast7Days } from '@/lib/learning-progress'
import { getDailyProblems, BankProblem } from '@/lib/problem-bank'
import { getWrongNotes } from '@/lib/wrong-notes'
import BottomNav from '@/components/BottomNav'
import MathRenderer from '@/components/MathRenderer'
import { FadeIn, FadeInUp, StaggerContainer, StaggerItem, FloatAnimation } from '@/components/ui/AnimatedContainer'
import { AnimatedButton } from '@/components/ui/AnimatedButton'
import { FeatureCard } from '@/components/ui/Card'
import Skeleton, { SkeletonCard } from '@/components/Skeleton'

export default function HomePage() {
  const router = useRouter()
  const [ready, setReady] = useState(false)
  const [isNewUser, setIsNewUser] = useState(true)
  const [grade, setGrade] = useState('')
  const [profile, setProfile] = useState({ nickname: '', grade: '', avatar: '🧑‍🎓' })
  const [dailyProblems, setDailyProblems] = useState<BankProblem[]>([])
  const [stats, setStats] = useState<any>(null)
  const [progress, setProgress] = useState<any>(null)
  const [weakTopics, setWeakTopics] = useState<any[]>([])
  const [wrongNoteCount, setWrongNoteCount] = useState(0)
  const [streak, setStreak] = useState(0)
  const [last7, setLast7] = useState<any[]>([])

  useEffect(() => {
    const g = getGrade()
    if (!g) {
      setIsNewUser(true)
      setReady(true)
      return
    }
    setIsNewUser(false)
    setGrade(g)
    setProfile(getProfile())
    setStats(getStats())
    const prog = getProgress()
    setProgress(prog)
    setDailyProblems(getDailyProblems(g, 3))
    setWeakTopics(getWeakTopicsRecommendation(prog))
    setWrongNoteCount(getWrongNotes().length)
    setStreak(getConsecutiveDays(prog))
    setLast7(getLast7Days(prog))
    setReady(true)
  }, [])

  if (!ready) return (
    <div className="dashboard-page">
      <header className="dashboard-header" style={{ padding: '14px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Skeleton width={44} height={44} borderRadius="14px" />
          <div>
            <Skeleton width={120} height={16} className="mb-2" />
            <Skeleton width={160} height={11} />
          </div>
        </div>
      </header>
      <div style={{ padding: 16 }}>
        <SkeletonCard lines={2} />
        <SkeletonCard lines={3} />
        <SkeletonCard lines={2} />
      </div>
    </div>
  )

  if (isNewUser) {
    return <LandingView router={router} />
  }

  const accuracy = progress ? getAccuracyRate(progress) : 0

  return (
    <div className="dashboard-page">
      {/* 헤더 */}
      <header className="dashboard-header">
        <div className="dashboard-header-left">
          <div className="dashboard-avatar">{profile.avatar}</div>
          <div>
            <div className="dashboard-greeting">
              안녕, <strong>{profile.nickname || '친구'}</strong>! 👋
            </div>
            <div className="dashboard-subtitle">오늘도 수학친구와 함께해요</div>
          </div>
        </div>
        <div className="dashboard-streak-badge">
          🔥 {streak}일
        </div>
      </header>

      <div className="dashboard-scroll">
        {/* 학습 통계 카드 */}
        <section className="dashboard-section">
          <div className="stat-cards-row">
            <motion.div className="stat-card stat-card-green" whileTap={{ scale: 0.97 }}>
              <div className="stat-card-icon">📝</div>
              <div className="stat-card-value">{stats?.totalSolved || 0}</div>
              <div className="stat-card-label">총 풀은 문제</div>
            </motion.div>
            <motion.div className="stat-card stat-card-blue" whileTap={{ scale: 0.97 }}>
              <div className="stat-card-icon">🎯</div>
              <div className="stat-card-value">{accuracy}%</div>
              <div className="stat-card-label">정답률</div>
            </motion.div>
            <motion.div className="stat-card stat-card-orange" whileTap={{ scale: 0.97 }}>
              <div className="stat-card-icon">🔥</div>
              <div className="stat-card-value">{streak}</div>
              <div className="stat-card-label">연속 학습일</div>
            </motion.div>
          </div>
        </section>

        {/* 주간 활동 히트맵 */}
        <section className="dashboard-section">
          <h3 className="section-title">📅 이번 주 활동</h3>
          <div className="weekly-heatmap">
            {last7.map((day, i) => {
              const dayNames = ['일', '월', '화', '수', '목', '금', '토']
              const d = new Date(day.date)
              const isToday = day.date === new Date().toISOString().split('T')[0]
              return (
                <div key={day.date} className={`heatmap-day ${isToday ? 'heatmap-today' : ''}`}>
                  <div className="heatmap-label">{dayNames[d.getDay()]}</div>
                  <div className={`heatmap-cell ${day.solved > 0 ? 'heatmap-active' : 'heatmap-empty'} ${day.solved >= 5 ? 'heatmap-high' : day.solved >= 3 ? 'heatmap-mid' : ''}`}>
                    {day.solved > 0 ? day.solved : '·'}
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* 오늘의 문제 */}
        <section className="dashboard-section">
          <h3 className="section-title">🌟 오늘의 문제</h3>
          <div className="daily-problems">
            {dailyProblems.map((p, i) => (
              <motion.button
                key={p.id}
                className="daily-problem-card"
                whileTap={{ scale: 0.98 }}
                onClick={() => router.push('/practice')}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                aria-label={`오늘의 문제: ${p.subcategory} - ${p.difficulty === 'easy' ? '쉬움' : p.difficulty === 'medium' ? '보통' : '어려움'}`}
                style={{ textAlign: 'left', background: 'none', border: 'none', width: '100%', cursor: 'pointer' }}
              >
                <div className="daily-problem-top">
                  <span className={`difficulty-badge diff-${p.difficulty}`}>
                    {p.difficulty === 'easy' ? '😊 쉬움' : p.difficulty === 'medium' ? '🤔 보통' : '🔥 어려움'}
                  </span>
                  <span className="problem-subcategory">{p.subcategory}</span>
                </div>
                <div className="daily-problem-question">
                  <MathRenderer text={p.question.length > 60 ? p.question.slice(0, 60) + '...' : p.question} />
                </div>
              </motion.button>
            ))}
          </div>
        </section>

        {/* 취약 단원 추천 */}
        {weakTopics.length > 0 && (
          <section className="dashboard-section">
            <h3 className="section-title">⚠️ 취약 단원</h3>
            <div className="weak-topics">
              {weakTopics.slice(0, 3).map((wt) => (
                <motion.button
                  key={wt.topicId}
                  className="weak-topic-card"
                  whileTap={{ scale: 0.98 }}
                  onClick={() => router.push('/practice')}
                  aria-label={`취약 단원: ${wt.topicLabel} - 정답률 ${wt.accuracy}%`}
                  style={{ textAlign: 'left', background: 'none', border: 'none', width: '100%', cursor: 'pointer' }}
                >
                  <div className="weak-topic-info">
                    <div className="weak-topic-name">{wt.topicLabel}</div>
                    <div className="weak-topic-acc">정답률 {wt.accuracy}%</div>
                  </div>
                  <div className="weak-topic-bar-wrap">
                    <div className="weak-topic-bar" style={{ width: `${wt.accuracy}%` }} />
                  </div>
                </motion.button>
              ))}
            </div>
          </section>
        )}

        {/* 빠른 메뉴 */}
        <section className="dashboard-section">
          <h3 className="section-title">🚀 빠른 시작</h3>
          <div className="quick-menu-grid">
            <motion.button className="quick-menu-item" whileTap={{ scale: 0.95 }} onClick={() => router.push('/solve')}>
              <span className="quick-menu-icon">📸</span>
              <span className="quick-menu-label">사진 풀이</span>
            </motion.button>
            <motion.button className="quick-menu-item" whileTap={{ scale: 0.95 }} onClick={() => router.push('/practice')}>
              <span className="quick-menu-icon">📚</span>
              <span className="quick-menu-label">문제 풀기</span>
            </motion.button>
            <motion.button className="quick-menu-item" whileTap={{ scale: 0.95 }} onClick={() => router.push('/wrong-notes')}>
              <span className="quick-menu-icon">📓</span>
              <span className="quick-menu-label">오답노트 ({wrongNoteCount})</span>
            </motion.button>
            <motion.button className="quick-menu-item" whileTap={{ scale: 0.95 }} onClick={() => router.push('/achievements')}>
              <span className="quick-menu-icon">🏆</span>
              <span className="quick-menu-label">업적</span>
            </motion.button>
          </div>
        </section>

        {/* Footer */}
        <div className="dashboard-footer">
          <p style={{ marginBottom: 6 }}>상호: 라이트온 플러스 랩 | 대표: 박승혁</p>
          <p style={{ marginBottom: 6 }}>사업자등록번호: 229-15-70907 | 통신판매업신고: 제 2026-안양동안-0514 호</p>
          <p style={{ marginBottom: 6 }}>주소: 경기도 안양시 동안구 관평로 333, 6동 504호</p>
          <p style={{ marginBottom: 6 }}>070-8098-5734 | support@lightonpluslab.com</p>
          <p style={{ marginBottom: 10 }}>© 2026 LightOn Plus Lab. All rights reserved.</p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12 }}>
            <a href="/terms" style={{ background: 'var(--primary-gradient-short)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', textDecoration: 'none', fontSize: 12, fontWeight: 600 }}>이용약관</a>
            <span style={{ color: 'var(--border-strong)' }}>|</span>
            <a href="/privacy" style={{ background: 'var(--primary-gradient-short)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', textDecoration: 'none', fontSize: 12, fontWeight: 600 }}>개인정보처리방침</a>
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  )
}

// ── 랜딩 뷰 (신규 사용자) ──
function LandingView({ router }: { router: any }) {
  const features = [
    { img: '/feature-camera.png', title: '사진으로 풀이', desc: '문제를 찍으면 AI가 즉시 인식하고 단계별로 풀어줘요' },
    { img: '/feature-game.png', title: '게임처럼 공부', desc: 'XP를 모으고 레벨업하며 배지를 수집해요' },
    { img: '/feature-ai.png', title: 'AI 연습문제', desc: '나만의 맞춤 연습문제로 실력을 키워요' },
  ]

  const mathSymbols = ['∫', 'π', '∑', 'Δ', '√', '∞', '÷', '×']
  const symbolPositions = [
    { top: '12%', left: '6%' }, { top: '50%', left: '88%' }, { top: '28%', left: '92%' },
    { top: '68%', left: '4%' }, { top: '18%', left: '52%' }, { top: '58%', left: '72%' },
    { top: '75%', left: '85%' }, { top: '35%', left: '10%' },
  ]
  const symbolSizes = [22, 28, 18, 24, 20, 26, 16, 20]

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'linear-gradient(180deg, #0a0a14 0%, #111827 50%, #1a1a2e 100%)' }}>
      <div className="relative overflow-hidden flex-1">
        {/* Ambient glow orbs */}
        <motion.div
          style={{
            position: 'absolute',
            top: '10%',
            left: '20%',
            width: 300,
            height: 300,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(251,146,60,0.12) 0%, transparent 70%)',
            filter: 'blur(40px)',
          }}
          animate={{ scale: [1, 1.2, 1], opacity: [0.6, 0.9, 0.6] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          style={{
            position: 'absolute',
            bottom: '20%',
            right: '10%',
            width: 250,
            height: 250,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(244,114,182,0.1) 0%, transparent 70%)',
            filter: 'blur(40px)',
          }}
          animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0.8, 0.5] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
        />

        {/* Math symbols floating */}
        {mathSymbols.map((symbol, i) => (
          <FloatAnimation key={symbol} delay={i * 0.4}>
            <motion.div
              style={{
                position: 'absolute',
                top: symbolPositions[i].top,
                left: symbolPositions[i].left,
                fontSize: symbolSizes[i],
                color: 'rgba(251,146,60,0.15)',
                fontWeight: 700,
                pointerEvents: 'none',
                userSelect: 'none',
              }}
              animate={{
                rotate: [0, 8, -4, 0],
                scale: [1, 1.15, 0.9, 1],
                y: [0, -10, 5, 0],
              }}
              transition={{
                duration: 5 + i * 0.6,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: i * 0.3,
              }}
            >
              {symbol}
            </motion.div>
          </FloatAnimation>
        ))}

        <div className="relative z-10 text-center pt-14 pb-8 px-6">
          <FadeIn delay={0.2}>
            <motion.div
              style={{
                marginBottom: 20,
                display: 'flex',
                justifyContent: 'center',
                position: 'relative',
              }}
              whileHover={{ scale: 1.05 }}
            >
              <motion.div
                style={{
                  width: 120,
                  height: 120,
                  borderRadius: '32px',
                  background: 'linear-gradient(135deg, #fb923c, #fbbf24, #f472b6)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 56,
                  boxShadow: '0 0 60px rgba(251,146,60,0.4), 0 0 120px rgba(244,114,182,0.2)',
                }}
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
              >
                🔢
              </motion.div>
              {/* Sparkle decorations */}
              {['⭐', '✨', '💫'].map((sparkle, i) => (
                <motion.span
                  key={sparkle}
                  style={{
                    position: 'absolute',
                    fontSize: [18, 14, 16][i],
                    top: [`5%`, `${15 + i * 5}%`, '50%'][i],
                    right: [`5%`, `${10 + i * 3}%`, '0%'][i],
                  }}
                  animate={{ scale: [0, 1, 0], opacity: [0, 1, 0], rotate: [0, 180, 360] }}
                  transition={{ duration: 2, repeat: Infinity, delay: i * 0.8 }}
                >
                  {sparkle}
                </motion.span>
              ))}
            </motion.div>
          </FadeIn>

          <FadeInUp delay={0.4}>
            <h1
              style={{
                fontSize: 32,
                fontWeight: 900,
                letterSpacing: '-0.02em',
                marginBottom: 12,
                background: 'linear-gradient(135deg, #fb923c 0%, #fbbf24 40%, #f472b6 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                lineHeight: 1.2,
              }}
            >
              수학이 쉬워지는 마법 ✨
            </h1>
          </FadeInUp>

          <FadeInUp delay={0.6}>
            <p style={{ fontSize: 15, color: 'rgba(249,250,251,0.6)', lineHeight: 1.7, maxWidth: 320, margin: '0 auto 8px' }}>
              수학이 어려울 때,<br />
              <span style={{ fontWeight: 700, background: 'linear-gradient(135deg, #fb923c, #f472b6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                사진 한 장
              </span>
              이면 끝!
            </p>
          </FadeInUp>

          <FadeInUp delay={0.8}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 16px',
                borderRadius: 20,
                background: 'rgba(251,146,60,0.1)',
                border: '1px solid rgba(251,146,60,0.2)',
                marginTop: 4,
              }}
            >
              <span style={{ fontSize: 14 }}>🤖</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#fb923c' }}>Gemini AI 기반</span>
            </div>
          </FadeInUp>
        </div>
      </div>

      <div style={{ padding: '0 24px 0', textAlign: 'center', position: 'relative', zIndex: 10 }}>
        <FadeInUp delay={1.0}>
          <motion.button
            onClick={() => router.push('/profile')}
            whileTap={{ scale: 0.97 }}
            whileHover={{ scale: 1.02, boxShadow: '0 0 40px rgba(251,146,60,0.4)' }}
            style={{
              width: '100%',
              maxWidth: 360,
              padding: '16px 24px',
              borderRadius: 16,
              border: 'none',
              background: 'linear-gradient(135deg, #fb923c, #f472b6)',
              color: 'white',
              fontSize: 16,
              fontWeight: 800,
              cursor: 'pointer',
              boxShadow: '0 8px 32px rgba(251,146,60,0.3)',
              letterSpacing: '-0.01em',
            }}
          >
            무료로 시작하기 🚀
          </motion.button>
        </FadeInUp>
        <FadeInUp delay={1.2}>
          <p style={{ fontSize: 11, color: 'rgba(249,250,251,0.4)', marginTop: 12, marginBottom: 0 }}>
            가입 없이 바로 시작 · 하루 5문제 무료
          </p>
        </FadeInUp>
      </div>

      <div style={{ padding: '20px 20px 12px', flex: 1, position: 'relative', zIndex: 10 }}>
        <StaggerContainer>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 360, margin: '0 auto' }}>
            {features.map((feature, index) => (
              <StaggerItem key={feature.title}>
                <FeatureCard image={feature.img} title={feature.title} description={feature.desc} delay={1.4 + index * 0.1} />
              </StaggerItem>
            ))}
          </div>
        </StaggerContainer>
      </div>

      <FadeIn delay={2.0}>
        <div style={{ textAlign: 'center', padding: '0 24px 8px', position: 'relative', zIndex: 10 }}>
          <motion.div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px 20px',
              borderRadius: 20,
              background: 'rgba(251,146,60,0.08)',
              border: '1px solid rgba(251,146,60,0.15)',
            }}
            whileHover={{ scale: 1.05 }}
          >
            <span style={{ fontSize: 18 }}>🎓</span>
            <span style={{ fontSize: 13, fontWeight: 700, color: '#fb923c' }}>10,000+ 학생이 사용 중</span>
          </motion.div>
        </div>
      </FadeIn>

      <FadeIn delay={2.2}>
        <div style={{ textAlign: 'center', padding: '8px 24px 32px', position: 'relative', zIndex: 10 }}>
          <p style={{ fontSize: 11, color: 'rgba(249,250,251,0.3)', lineHeight: 1.8 }}>
            초등 ~ 수능 · AI 수학 과외<br />
            <span style={{ opacity: 0.6 }}>© 2026 LightOn Plus Lab. All rights reserved.</span><br />
            <a href="/terms" style={{ color: '#fb923c', textDecoration: 'none', marginRight: 8, fontWeight: 600 }}>이용약관</a>
            <span style={{ opacity: 0.3 }}>|</span>
            <a href="/privacy" style={{ color: '#fb923c', textDecoration: 'none', marginLeft: 8, fontWeight: 600 }}>개인정보처리방침</a>
          </p>
        </div>
      </FadeIn>
    </div>
  )
}
