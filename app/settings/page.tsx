'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import BottomNav from '@/components/BottomNav'
import { getGrade, getProfile, saveProfile, getTheme, setTheme, clearHistory, type ThemeMode } from '@/lib/storage'
import { GRADES } from '@/lib/constants'
import { AlertDialog } from '@/components/ConfirmDialog'

export default function SettingsPage() {
  const router = useRouter()
  const [grade, setGrade] = useState('')
  const [profile, setProfile] = useState({ nickname: '', grade: '', avatar: '🧑‍🎓' })
  const [themeMode, setThemeMode] = useState<ThemeMode>('system')
  const [showResetConfirm, setShowResetConfirm] = useState(false)
  const [showGradeSelector, setShowGradeSelector] = useState(false)
  const [showResetDone, setShowResetDone] = useState(false)

  useEffect(() => {
    const g = getGrade()
    if (!g) { router.replace('/profile'); return }
    setGrade(g)
    setProfile(getProfile())
    setThemeMode(getTheme())
  }, [router])

  const handleGradeChange = (newGrade: string) => {
    const newProfile = { ...profile, grade: newGrade }
    saveProfile(newProfile)
    setProfile(newProfile)
    setGrade(newGrade)
    setShowGradeSelector(false)
  }

  const handleThemeChange = (mode: ThemeMode) => {
    setThemeMode(mode)
    setTheme(mode)
  }

  const handleResetData = () => {
    if (typeof window === 'undefined') return
    localStorage.removeItem('mt-learning-progress')
    localStorage.removeItem('mt-stats')
    localStorage.removeItem('mt-wrong-notes')
    clearHistory()
    setShowResetConfirm(false)
    setShowResetDone(true)
  }

  const gradeInfo = GRADES.find(g => g.id === grade)

  return (
    <div className="settings-page">
      <header className="page-header">
        <h1 className="page-title">⚙️ 설정</h1>
      </header>

      <div className="settings-scroll">
        {/* 프로필 섹션 */}
        <section className="settings-section">
          <h3 className="settings-section-title">👤 프로필</h3>
          <div className="settings-card">
            <div className="settings-profile-row">
              <div className="settings-avatar">{profile.avatar}</div>
              <div className="settings-profile-info">
                <div className="settings-nickname">{profile.nickname || '학생'}</div>
                <div className="settings-grade">{gradeInfo?.emoji} {gradeInfo?.label}</div>
              </div>
              <motion.button
                className="settings-edit-btn"
                whileTap={{ scale: 0.95 }}
                onClick={() => router.push('/profile')}
              >
                수정
              </motion.button>
            </div>
          </div>
        </section>

        {/* 학년 변경 */}
        <section className="settings-section">
          <h3 className="settings-section-title">🎓 학년 선택</h3>
          <div className="settings-card">
            <motion.button
              className="settings-row"
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowGradeSelector(!showGradeSelector)}
            >
              <span>현재 학년</span>
              <span className="settings-row-value">
                {gradeInfo?.emoji} {gradeInfo?.label} ›
              </span>
            </motion.button>
            {showGradeSelector && (
              <motion.div
                className="grade-selector-dropdown"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
              >
                {(['초등', '중등', '고등'] as const).map(group => (
                  <div key={group} className="grade-group">
                    <div className="grade-group-label">{group}</div>
                    <div className="grade-group-items">
                      {GRADES.filter(g => g.group === group).map(g => (
                        <motion.button
                          key={g.id}
                          className={`grade-option ${grade === g.id ? 'grade-option-active' : ''}`}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleGradeChange(g.id)}
                        >
                          <span>{g.emoji}</span>
                          <span>{g.label}</span>
                        </motion.button>
                      ))}
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </div>
        </section>

        {/* 테마 */}
        <section className="settings-section">
          <h3 className="settings-section-title">🎨 테마</h3>
          <div className="settings-card">
            <div className="theme-options">
              {([
                { value: 'light' as ThemeMode, label: '라이트', icon: '☀️' },
                { value: 'dark' as ThemeMode, label: '다크', icon: '🌙' },
                { value: 'system' as ThemeMode, label: '시스템', icon: '🔄' },
              ]).map(option => (
                <motion.button
                  key={option.value}
                  className={`theme-option ${themeMode === option.value ? 'theme-option-active' : ''}`}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleThemeChange(option.value)}
                >
                  <span className="theme-option-icon">{option.icon}</span>
                  <span className="theme-option-label">{option.label}</span>
                </motion.button>
              ))}
            </div>
          </div>
        </section>

        {/* 데이터 관리 */}
        <section className="settings-section">
          <h3 className="settings-section-title">🗂️ 데이터 관리</h3>
          <div className="settings-card">
            <motion.button
              className="settings-row settings-row-danger"
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowResetConfirm(true)}
            >
              <span>🗑️ 학습 데이터 초기화</span>
              <span className="settings-row-arrow">›</span>
            </motion.button>
          </div>
          {showResetConfirm && (
            <motion.div
              className="reset-confirm"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <p className="reset-confirm-text">
                모든 학습 기록, 오답노트, 통계가 삭제됩니다.<br />
                정말 초기화하시겠어요?
              </p>
              <div className="reset-confirm-buttons">
                <motion.button
                  className="reset-cancel-btn"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowResetConfirm(false)}
                >
                  취소
                </motion.button>
                <motion.button
                  className="reset-confirm-btn"
                  whileTap={{ scale: 0.95 }}
                  onClick={handleResetData}
                >
                  초기화
                </motion.button>
              </div>
            </motion.div>
          )}
        </section>

        {/* 앱 정보 */}
        <section className="settings-section">
          <h3 className="settings-section-title">ℹ️ 앱 정보</h3>
          <div className="settings-card">
            <div className="settings-row">
              <span>앱 이름</span>
              <span className="settings-row-value">수학친구</span>
            </div>
            <div className="settings-row">
              <span>버전</span>
              <span className="settings-row-value">2.0.0</span>
            </div>
            <div className="settings-row">
              <span>AI 엔진</span>
              <span className="settings-row-value">Gemini</span>
            </div>
            <motion.button
              className="settings-row"
              whileTap={{ scale: 0.98 }}
              onClick={() => router.push('/terms')}
            >
              <span>이용약관</span>
              <span className="settings-row-arrow">›</span>
            </motion.button>
            <motion.button
              className="settings-row"
              whileTap={{ scale: 0.98 }}
              onClick={() => router.push('/privacy')}
            >
              <span>개인정보처리방침</span>
              <span className="settings-row-arrow">›</span>
            </motion.button>
          </div>
        </section>

        <div className="settings-footer">
          <div className="settings-logo">🧮 수학친구</div>
          <p>© 2026 LightOn Plus Lab. All rights reserved.</p>
          <p className="settings-footer-sub">AI 기반 수학 학습 도우미</p>
        </div>
      </div>

      <AlertDialog
        open={showResetDone}
        message="학습 데이터가 초기화되었어요."
        onClose={() => {
          setShowResetDone(false)
          window.location.reload()
        }}
      />
      <BottomNav />
    </div>
  )
}
