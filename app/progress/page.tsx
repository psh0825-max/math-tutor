'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import BottomNav from '@/components/BottomNav'
import {
  getProgress, getAccuracyRate, getTopicAccuracyChart,
  getWeakTopicsRecommendation, getConsecutiveDays, getLast7Days,
  getWeeklyProgress, LearningProgress
} from '@/lib/learning-progress'
import { getWrongNotes, WrongNote } from '@/lib/wrong-notes'
import { getGrade } from '@/lib/storage'
import MathRenderer from '@/components/MathRenderer'
import Skeleton, { SkeletonCard } from '@/components/Skeleton'

export default function ProgressPage() {
  const router = useRouter()
  const [progress, setProgress] = useState<LearningProgress | null>(null)
  const [topicChart, setTopicChart] = useState<any[]>([])
  const [wrongNotes, setWrongNotes] = useState<WrongNote[]>([])
  const [weeklyProg, setWeeklyProg] = useState<any>(null)
  const [streak, setStreak] = useState(0)
  const [last7, setLast7] = useState<any[]>([])
  const [tab, setTab] = useState<'stats' | 'wrong'>('stats')

  useEffect(() => {
    const g = getGrade()
    if (!g) { router.replace('/profile'); return }
    const prog = getProgress()
    setProgress(prog)
    setTopicChart(getTopicAccuracyChart(prog))
    setWrongNotes(getWrongNotes())
    setWeeklyProg(getWeeklyProgress(prog))
    setStreak(getConsecutiveDays(prog))
    setLast7(getLast7Days(prog))
  }, [router])

  if (!progress) return (
    <div className="progress-page">
      <header className="page-header">
        <h1 className="page-title">📊 학습 진도</h1>
      </header>
      <div style={{ padding: 16 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 16 }}>
          {[1, 2, 3].map(i => (
            <div key={i} style={{ textAlign: 'center', padding: 12 }}>
              <Skeleton width={60} height={28} borderRadius={8} className="mx-auto mb-2" />
              <Skeleton width={50} height={10} borderRadius={6} className="mx-auto" />
            </div>
          ))}
        </div>
        <SkeletonCard lines={3} />
        <SkeletonCard lines={4} />
      </div>
      <BottomNav />
    </div>
  )

  const accuracy = getAccuracyRate(progress)

  return (
    <div className="progress-page">
      <header className="page-header">
        <h1 className="page-title">📊 학습 진도</h1>
      </header>

      <div className="progress-scroll">
        {/* 요약 카드 */}
        <section className="progress-summary">
          <div className="summary-grid">
            <div className="summary-item">
              <div className="summary-value">{progress.totalSolved}</div>
              <div className="summary-label">총 풀은 문제</div>
            </div>
            <div className="summary-item">
              <div className="summary-value">{accuracy}%</div>
              <div className="summary-label">정답률</div>
            </div>
            <div className="summary-item">
              <div className="summary-value">{streak}일</div>
              <div className="summary-label">연속 학습</div>
            </div>
          </div>
        </section>

        {/* 주간 진도 바 */}
        {weeklyProg && (
          <section className="dashboard-section">
            <h3 className="section-title">📅 이번 주 목표</h3>
            <div className="weekly-progress-card">
              <div className="weekly-progress-info">
                <span>{weeklyProg.solved} / {weeklyProg.goal}문제</span>
                <span className="weekly-progress-pct">{weeklyProg.percent}%</span>
              </div>
              <div className="progress-bar-track">
                <motion.div
                  className="progress-bar-fill"
                  initial={{ width: 0 }}
                  animate={{ width: `${weeklyProg.percent}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                />
              </div>
              <div className="weekly-days">{weeklyProg.daysActive}일 활동</div>
            </div>
          </section>
        )}

        {/* 학습 캘린더 (최근 7일) */}
        <section className="dashboard-section">
          <h3 className="section-title">🗓️ 최근 7일 활동</h3>
          <div className="calendar-week">
            {last7.map((day) => {
              const d = new Date(day.date)
              const dayNames = ['일', '월', '화', '수', '목', '금', '토']
              const isToday = day.date === new Date().toISOString().split('T')[0]
              return (
                <div key={day.date} className={`calendar-day ${isToday ? 'calendar-today' : ''} ${day.solved > 0 ? 'calendar-active' : ''}`}>
                  <div className="calendar-day-name">{dayNames[d.getDay()]}</div>
                  <div className="calendar-day-num">{d.getDate()}</div>
                  <div className="calendar-day-dot">
                    {day.solved > 0 ? '✅' : '·'}
                  </div>
                  {day.solved > 0 && <div className="calendar-day-count">{day.solved}문제</div>}
                </div>
              )
            })}
          </div>
        </section>

        {/* 탭 전환 */}
        <div className="progress-tabs">
          <button className={`progress-tab ${tab === 'stats' ? 'progress-tab-active' : ''}`} onClick={() => setTab('stats')}>
            📈 단원별 분석
          </button>
          <button className={`progress-tab ${tab === 'wrong' ? 'progress-tab-active' : ''}`} onClick={() => setTab('wrong')}>
            📓 오답노트 ({wrongNotes.length})
          </button>
        </div>

        {/* 단원별 정답률 바 차트 */}
        {tab === 'stats' && (
          <section className="dashboard-section">
            {topicChart.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📊</div>
                <p className="empty-text">아직 학습 데이터가 없어요</p>
                <p className="empty-sub">문제를 풀면 여기에 분석이 나타나요!</p>
                <motion.button
                  className="empty-cta"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => router.push('/practice')}
                >
                  문제 풀러 가기 →
                </motion.button>
              </div>
            ) : (
              <div className="topic-chart-list">
                {topicChart.map((tc, i) => (
                  <motion.div
                    key={tc.topicId}
                    className="topic-chart-item"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <div className="topic-chart-header">
                      <span className="topic-chart-name">{tc.topicLabel}</span>
                      <span className="topic-chart-stats">{tc.accuracy}% ({tc.solved}문제)</span>
                    </div>
                    <div className="topic-chart-bar-wrap">
                      <motion.div
                        className={`topic-chart-bar ${tc.accuracy >= 80 ? 'bar-green' : tc.accuracy >= 50 ? 'bar-orange' : 'bar-red'}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${tc.accuracy}%` }}
                        transition={{ duration: 0.6, delay: i * 0.05 }}
                      />
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* 오답 노트 */}
        {tab === 'wrong' && (
          <section className="dashboard-section">
            {wrongNotes.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📓</div>
                <p className="empty-text">오답이 없어요!</p>
                <p className="empty-sub">틀린 문제가 자동으로 여기에 기록돼요</p>
              </div>
            ) : (
              <div className="wrong-notes-list">
                {wrongNotes.slice(0, 20).map((note, i) => (
                  <motion.button
                    key={note.id}
                    className="wrong-note-item"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    onClick={() => router.push('/wrong-notes')}
                    aria-label={`오답: ${note.topicLabel} - ${note.question.slice(0, 40)}`}
                    style={{ textAlign: 'left', background: 'none', border: 'none', width: '100%', cursor: 'pointer' }}
                  >
                    <div className="wrong-note-top">
                      <span className={`difficulty-badge diff-${note.difficulty}`}>
                        {note.difficulty === 'easy' ? '쉬움' : note.difficulty === 'medium' ? '보통' : '어려움'}
                      </span>
                      <span className="wrong-note-topic">{note.topicLabel}</span>
                      <span className="wrong-note-date">
                        {new Date(note.createdAt).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                    <div className="wrong-note-question">
                      <MathRenderer text={note.question.length > 80 ? note.question.slice(0, 80) + '...' : note.question} />
                    </div>
                    <div className="wrong-note-answers">
                      <span className="wrong-answer">❌ {note.userAnswer}</span>
                      <span className="correct-answer">✅ {String(note.correctAnswer)}</span>
                    </div>
                  </motion.button>
                ))}
                {wrongNotes.length > 20 && (
                  <motion.button
                    className="view-all-btn"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => router.push('/wrong-notes')}
                  >
                    전체 보기 ({wrongNotes.length}개) →
                  </motion.button>
                )}
              </div>
            )}
          </section>
        )}

        <div className="dashboard-footer">
          <p>© 2026 LightOn Plus Lab. All rights reserved.</p>
        </div>
      </div>

      <BottomNav />
    </div>
  )
}
