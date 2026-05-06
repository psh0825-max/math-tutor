'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import BottomNav from '@/components/BottomNav'
import OnboardingFlow from '@/components/OnboardingFlow'
import LevelBar from '@/components/LevelBar'
import DailyStreak from '@/components/DailyStreak'
import WeeklyHeatmap from '@/components/WeeklyHeatmap'
import TopicChart from '@/components/TopicChart'
import { getProfile, saveProfile, getTheme, setTheme, ThemeMode } from '@/lib/storage'
import { getStats } from '@/lib/gamification'
import { getTopicAccuracy, getWeeklyActivity, getTotalStudyStats } from '@/lib/analytics'
import { GradeId, GRADES } from '@/lib/constants'
import { UserIcon, SunIcon, MoonIcon, MonitorIcon, BarChartIcon } from '@/components/icons'
import GradeSelector from '@/components/GradeSelector'
import { AlertDialog } from '@/components/ConfirmDialog'

const AVATARS = [
  { id: 'student-m', img: '/avatar-student-m.png', label: '학생' },
  { id: 'student-f', img: '/avatar-student-f.png', label: '여학생' },
  { id: 'boy', img: '/avatar-boy.png', label: '소년' },
  { id: 'girl', img: '/avatar-girl.png', label: '소녀' },
  { id: 'fox', img: '/avatar-fox.png', label: '여우' },
  { id: 'cat', img: '/avatar-cat.png', label: '고양이' },
  { id: 'dog', img: '/avatar-dog.png', label: '강아지' },
  { id: 'owl', img: '/avatar-owl.png', label: '부엉이' },
  { id: 'panda', img: '/avatar-panda.png', label: '판다' },
  { id: 'tiger', img: '/avatar-tiger.png', label: '호랑이' },
]

export default function ProfilePage() {
  const router = useRouter()
  const [nickname, setNickname] = useState('')
  const [grade, setGrade] = useState<string>('')
  const [avatar, setAvatar] = useState('student-m')
  const [themeMode, setThemeMode] = useState<ThemeMode>('system')
  const [stats, setStats] = useState(getStats())
  const [saved, setSaved] = useState(false)
  const [isNew, setIsNew] = useState(false)
  const [topicData, setTopicData] = useState<{ topic: string; correct: number; total: number }[]>([])
  const [weeklyData, setWeeklyData] = useState<{ date: string; count: number }[]>([])
  const [totalStats, setTotalStats] = useState({ totalProblems: 0, totalTime: 0, avgAccuracy: 0 })
  const [alertMsg, setAlertMsg] = useState('')

  useEffect(() => {
    const profile = getProfile()
    setNickname(profile.nickname)
    setGrade(profile.grade)
    setAvatar(profile.avatar || '🧑‍🎓')
    setThemeMode(getTheme())
    setStats(getStats())
    if (!profile.grade) {
      setIsNew(true)
    } else {
      setTopicData(getTopicAccuracy(profile.grade))
      setWeeklyData(getWeeklyActivity())
      setTotalStats(getTotalStudyStats())
    }
  }, [])

  const handleSave = () => {
    if (!grade) {
      setAlertMsg('학년을 선택해주세요!')
      return
    }
    saveProfile({ nickname: nickname || '수학친구', grade, avatar })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleThemeChange = (mode: ThemeMode) => {
    setThemeMode(mode)
    setTheme(mode)
  }

  if (isNew) {
    return (
      <OnboardingFlow
        onComplete={() => {
          router.push('/learn')
        }}
      />
    )
  }

  const gradeInfo = GRADES.find((g) => g.id === grade)

  return (
    <div style={{ height: '100dvh', display: 'flex', flexDirection: 'column', paddingBottom: 60 }}>
      {/* Header */}
      <header
        style={{
          padding: '14px 16px',
          background: 'var(--nav-bg)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderBottom: '1px solid var(--border)',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <UserIcon size={20} color="var(--primary)" filled />
          <h1 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text)' }}>프로필</h1>
        </div>
      </header>

      <div style={{ flex: 1, overflow: 'auto', padding: 16 }}>
        {/* Avatar & Level Card */}
        <div
          className="fade-in-up"
          style={{
            background: 'var(--card)',
            backdropFilter: 'blur(12px)',
            border: '1px solid var(--border)',
            borderRadius: 20,
            padding: 20,
            marginBottom: 12,
            textAlign: 'center',
            boxShadow: 'var(--shadow)',
          }}
        >
          <img src={AVATARS.find(a => a.id === avatar)?.img || '/avatar-student-m.png'} alt="" style={{ width: 64, height: 64, borderRadius: '50%', objectFit: 'cover', marginBottom: 8 }} />
          <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text)', marginBottom: 2 }}>
            {nickname || '수학친구'}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>
            {gradeInfo?.label || ''}
          </div>
          <LevelBar stats={stats} />
        </div>

        {/* Streak */}
        <div className="fade-in-up" style={{ marginBottom: 12 }}>
          <DailyStreak streak={stats.streak} />
        </div>

        {/* Analytics Dashboard */}
        <div
          className="fade-in-up"
          style={{
            background: 'var(--card)',
            backdropFilter: 'blur(12px)',
            border: '1px solid var(--border)',
            borderRadius: 20,
            padding: 16,
            marginBottom: 12,
            boxShadow: 'var(--shadow)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <BarChartIcon size={18} color="var(--primary)" />
            <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)' }}>학습 분석</span>
          </div>

          {/* Stats row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 16 }}>
            <div style={{ textAlign: 'center', padding: '10px 4px', background: 'var(--bg2)', borderRadius: 12 }}>
              <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--primary)' }}>{totalStats.totalProblems}</div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>총 문제 수</div>
            </div>
            <div style={{ textAlign: 'center', padding: '10px 4px', background: 'var(--bg2)', borderRadius: 12 }}>
              <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--green)' }}>{totalStats.avgAccuracy}%</div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>평균 정답률</div>
            </div>
            <div style={{ textAlign: 'center', padding: '10px 4px', background: 'var(--bg2)', borderRadius: 12 }}>
              <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--accent)' }}>{stats.xp}</div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>총 XP</div>
            </div>
          </div>

          {/* Weekly heatmap */}
          <WeeklyHeatmap data={weeklyData} />

          {/* Topic accuracy */}
          {topicData.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <TopicChart data={topicData} grade={grade} />
            </div>
          )}
        </div>

        {/* Avatar selection */}
        <div
          className="fade-in-up"
          style={{
            background: 'var(--card)',
            backdropFilter: 'blur(12px)',
            border: '1px solid var(--border)',
            borderRadius: 20,
            padding: 16,
            marginBottom: 12,
            boxShadow: 'var(--shadow)',
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10, color: 'var(--text)' }}>
            아바타 선택
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {AVATARS.map((a) => (
              <button
                key={a.id}
                onClick={() => setAvatar(a.id)}
                aria-label={`아바타 ${a.label}`}
                style={{
                  width: 50,
                  height: 50,
                  borderRadius: '50%',
                  border: avatar === a.id ? '2.5px solid var(--primary)' : '2px solid var(--border)',
                  background: avatar === a.id ? 'var(--primary-light)' : 'var(--bg2)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.2s',
                  transform: avatar === a.id ? 'scale(1.08)' : 'scale(1)',
                  padding: 2,
                  overflow: 'hidden',
                }}
              >
                <img src={a.img} alt={a.label} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
              </button>
            ))}
          </div>
        </div>

        {/* Nickname */}
        <div
          className="fade-in-up"
          style={{
            background: 'var(--card)',
            backdropFilter: 'blur(12px)',
            border: '1px solid var(--border)',
            borderRadius: 20,
            padding: 16,
            marginBottom: 12,
            boxShadow: 'var(--shadow)',
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8, color: 'var(--text)' }}>
            닉네임
          </div>
          <input
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="닉네임을 입력해주세요"
            maxLength={12}
            style={{
              width: '100%',
              padding: '12px 14px',
              borderRadius: 12,
              border: '2px solid var(--border)',
              background: 'var(--bg2)',
              fontSize: 14,
              color: 'var(--text)',
              outline: 'none',
              minHeight: 44,
              transition: 'border-color 0.2s',
            }}
            onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--primary)' }}
            onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--border)' }}
          />
        </div>

        {/* Grade */}
        <div
          className="fade-in-up"
          style={{
            background: 'var(--card)',
            backdropFilter: 'blur(12px)',
            border: '1px solid var(--border)',
            borderRadius: 20,
            padding: 16,
            marginBottom: 12,
            boxShadow: 'var(--shadow)',
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10, color: 'var(--text)' }}>
            학년 선택
          </div>
          <GradeSelector value={grade} onChange={(g: GradeId) => setGrade(g)} compact />
        </div>

        {/* Theme */}
        <div
          className="fade-in-up"
          style={{
            background: 'var(--card)',
            backdropFilter: 'blur(12px)',
            border: '1px solid var(--border)',
            borderRadius: 20,
            padding: 16,
            marginBottom: 12,
            boxShadow: 'var(--shadow)',
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10, color: 'var(--text)' }}>
            테마
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {[
              { mode: 'light' as ThemeMode, label: '라이트', icon: <SunIcon size={16} color="currentColor" /> },
              { mode: 'dark' as ThemeMode, label: '다크', icon: <MoonIcon size={16} color="currentColor" /> },
              { mode: 'system' as ThemeMode, label: '시스템', icon: <MonitorIcon size={16} color="currentColor" /> },
            ].map((t) => (
              <button
                key={t.mode}
                onClick={() => handleThemeChange(t.mode)}
                style={{
                  flex: 1,
                  padding: '10px',
                  borderRadius: 12,
                  border: themeMode === t.mode
                    ? '2px solid var(--primary)'
                    : '2px solid var(--border)',
                  background: themeMode === t.mode ? 'var(--primary-light)' : 'var(--bg2)',
                  color: themeMode === t.mode ? 'var(--primary)' : 'var(--text)',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 4,
                }}
              >
                {t.icon}
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Save */}
        <button
          onClick={handleSave}
          style={{
            width: '100%',
            background: 'var(--primary-gradient)',
            color: 'white',
            border: 'none',
            borderRadius: 16,
            padding: '15px',
            fontSize: 16,
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 6px 24px var(--primary-glow)',
            marginBottom: 12,
            transition: 'transform 0.2s',
          }}
        >
          {saved ? '✅ 저장 완료!' : '저장하기'}
        </button>

        <div style={{ textAlign: 'center', padding: '8px 0 20px', fontSize: 11, color: 'var(--text-muted)' }}>
          © 2026 lightonpluslab. All rights reserved.
          <br />
          수학친구 v3.5 · Powered by Gemini AI
        </div>
      </div>

      <AlertDialog open={!!alertMsg} message={alertMsg} onClose={() => setAlertMsg('')} />
      <BottomNav />
    </div>
  )
}
