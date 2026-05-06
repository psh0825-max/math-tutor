'use client'
import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import BottomNav from '@/components/BottomNav'
import MathRenderer from '@/components/MathRenderer'
import { getGrade } from '@/lib/storage'
import { getStats, addXP, recordPractice } from '@/lib/gamification'
import { GRADES, TOPICS, XP_PER_DIFFICULTY } from '@/lib/constants'
import { addWrongNote } from '@/lib/wrong-notes'
import { logPractice } from '@/lib/analytics'
import ConfettiEffect from '@/components/ConfettiEffect'
import { AlertDialog } from '@/components/ConfirmDialog'

interface Problem {
  id: number
  type?: 'multiple-choice' | 'short-answer' | 'fill-blank' | 'descriptive'
  question: string
  difficulty: 'easy' | 'medium' | 'hard'
  options: string[]
  answer: number | string
  explanation: string
  points?: number
  imageUrl?: string | null
}

type Phase = 'setup' | 'loading' | 'exam' | 'grading' | 'result'

const TIMER_OPTIONS = [
  { value: 10, label: '10분' },
  { value: 20, label: '20분' },
  { value: 30, label: '30분' },
]

const PROBLEM_COUNTS = [5, 10, 15]

export default function ExamPage() {
  const router = useRouter()
  const [grade, setGrade] = useState('')
  const [topic, setTopic] = useState('')
  const [phase, setPhase] = useState<Phase>('setup')
  const [problems, setProblems] = useState<Problem[]>([])
  const [answers, setAnswers] = useState<Record<number, number | string>>({})
  const [timerMinutes, setTimerMinutes] = useState(20)
  const [problemCount, setProblemCount] = useState(10)
  const [timeLeft, setTimeLeft] = useState(0)
  const [results, setResults] = useState<boolean[]>([])
  const [showConfetti, setShowConfetti] = useState(false)
  const [examStartTime, setExamStartTime] = useState(0)
  const [currentView, setCurrentView] = useState(0) // which problem is visible
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const [alertMsg, setAlertMsg] = useState('')

  useEffect(() => {
    const g = getGrade()
    if (!g) { router.replace('/profile'); return }
    setGrade(g)
  }, [router])

  // Timer countdown
  useEffect(() => {
    if (phase !== 'exam' || timeLeft <= 0) return
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current!)
          handleSubmit()
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [phase])

  const topics = TOPICS[grade] || []
  const gradeInfo = GRADES.find(g => g.id === grade)

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  const timerColor = timeLeft <= 60 ? 'var(--red)' : timeLeft <= 180 ? 'var(--orange)' : 'var(--text)'

  const startExam = async () => {
    setPhase('loading')
    try {
      const r = await fetch('/api/practice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ grade, topic, problemType: 'mixed', count: problemCount, mode: 'hybrid' }),
      })
      const data = await r.json()
      if (!r.ok || data.error) throw new Error(data.error)
      setProblems(data.problems)
      setAnswers({})
      setTimeLeft(timerMinutes * 60)
      setExamStartTime(Date.now())
      setCurrentView(0)
      setPhase('exam')
    } catch (e: any) {
      setAlertMsg(e?.message || '문제 생성에 실패했어요.')
      setPhase('setup')
    }
  }

  const handleSubmit = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current)
    setPhase('grading')

    // Grade all problems
    const newResults = problems.map((p, i) => {
      const userAns = answers[i]
      if (userAns === undefined || userAns === '') return false
      const isMultipleChoice = !p.type || p.type === 'multiple-choice'
      if (isMultipleChoice) {
        return userAns === p.answer
      } else {
        return String(p.answer).trim().toLowerCase().replace(/\s/g, '') ===
               String(userAns).trim().toLowerCase().replace(/\s/g, '')
      }
    })
    setResults(newResults)

    // Save wrong notes
    const topicInfo = topics.find(t => t.id === topic)
    problems.forEach((p, i) => {
      const isMultipleChoice = !p.type || p.type === 'multiple-choice'
      if (!newResults[i]) {
        addWrongNote({
          question: p.question,
          userAnswer: isMultipleChoice
            ? (answers[i] !== undefined && p.options[answers[i] as number]) || '미선택'
            : String(answers[i] || '미작성'),
          correctAnswer: isMultipleChoice
            ? p.options[p.answer as number] || String(p.answer)
            : String(p.answer),
          explanation: p.explanation,
          topic: topic || 'mixed',
          topicLabel: topicInfo?.label || '종합',
          difficulty: p.difficulty,
          grade,
          createdAt: Date.now(),
        })
      }
    })

    // Add XP
    let totalXP = 0
    newResults.forEach((correct, i) => {
      if (correct) {
        totalXP += XP_PER_DIFFICULTY[problems[i].difficulty]
      }
    })
    if (totalXP > 0) addXP(totalXP)

    // Log practice
    const correctCount = newResults.filter(Boolean).length
    logPractice({
      topic: topic || 'mixed',
      topicLabel: topicInfo?.label || '종합',
      grade,
      correct: correctCount,
      total: problems.length,
      xpEarned: totalXP,
      timeSpent: Math.round((Date.now() - examStartTime) / 1000),
    })
    recordPractice(problems.length)

    if (correctCount === problems.length) {
      setShowConfetti(true)
      setTimeout(() => setShowConfetti(false), 3000)
    }

    setPhase('result')
  }, [problems, answers, topics, topic, grade, examStartTime])

  const correctCount = results.filter(Boolean).length
  const totalPoints = problems.reduce((sum, p) => sum + (p.points || 10), 0)
  const earnedPoints = problems.reduce((sum, p, i) => results[i] ? sum + (p.points || 10) : sum, 0)
  const accuracy = problems.length > 0 ? Math.round((correctCount / problems.length) * 100) : 0
  const timeSpent = Math.round((Date.now() - examStartTime) / 1000)

  const getScoreGrade = (acc: number) => {
    if (acc >= 90) return { emoji: '🏆', label: '우수', color: 'var(--green)' }
    if (acc >= 70) return { emoji: '👍', label: '양호', color: 'var(--blue)' }
    if (acc >= 50) return { emoji: '💪', label: '노력 필요', color: 'var(--orange)' }
    return { emoji: '📚', label: '복습 권장', color: 'var(--red)' }
  }

  return (
    <div style={{ height: '100dvh', display: 'flex', flexDirection: 'column', paddingBottom: 60 }}>
      {/* Header */}
      <header style={{
        padding: '14px 16px',
        background: 'var(--card)',
        borderBottom: '1px solid var(--border)',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h1 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text)' }}>📝 시험 모드</h1>
          {phase === 'exam' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{
                fontSize: 16, fontWeight: 800, color: timerColor,
                fontVariantNumeric: 'tabular-nums',
              }}>
                ⏱ {formatTime(timeLeft)}
              </span>
              <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>
                {Object.keys(answers).length}/{problems.length} 작성
              </span>
            </div>
          )}
        </div>
      </header>

      <div style={{ flex: 1, overflow: 'auto', padding: 16 }}>
        {/* ── Setup ── */}
        {phase === 'setup' && (
          <div className="fade-in-up">
            <div style={{
              background: 'var(--card)', border: '1px solid var(--border)',
              borderRadius: 16, padding: 16, marginBottom: 16,
            }}>
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10, color: 'var(--text)' }}>
                {gradeInfo?.emoji} {gradeInfo?.label} 단원 선택
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {topics.map(t => (
                  <button key={t.id} onClick={() => setTopic(t.id)} style={{
                    padding: '8px 14px', borderRadius: 20,
                    border: topic === t.id ? '2px solid var(--primary)' : '1.5px solid var(--border)',
                    background: topic === t.id ? 'var(--primary-light)' : 'var(--card)',
                    color: topic === t.id ? 'var(--primary)' : 'var(--text)',
                    fontSize: 12, fontWeight: 600, cursor: 'pointer',
                  }}>{t.label}</button>
                ))}
                <button onClick={() => setTopic('')} style={{
                  padding: '8px 14px', borderRadius: 20,
                  border: !topic ? '2px solid var(--primary)' : '1.5px solid var(--border)',
                  background: !topic ? 'var(--primary-light)' : 'var(--card)',
                  color: !topic ? 'var(--primary)' : 'var(--text)',
                  fontSize: 12, fontWeight: 600, cursor: 'pointer',
                }}>🎲 종합</button>
              </div>
            </div>

            {/* Timer selection */}
            <div style={{
              background: 'var(--card)', border: '1px solid var(--border)',
              borderRadius: 16, padding: 16, marginBottom: 16,
            }}>
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10, color: 'var(--text)' }}>
                ⏱ 시험 시간
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {TIMER_OPTIONS.map(t => (
                  <button key={t.value} onClick={() => setTimerMinutes(t.value)} style={{
                    flex: 1, padding: '10px', borderRadius: 12,
                    border: timerMinutes === t.value ? '2px solid var(--accent)' : '1.5px solid var(--border)',
                    background: timerMinutes === t.value ? 'rgba(139,92,246,0.1)' : 'var(--card)',
                    color: timerMinutes === t.value ? 'var(--accent)' : 'var(--text)',
                    fontSize: 14, fontWeight: 700, cursor: 'pointer',
                  }}>{t.label}</button>
                ))}
              </div>
            </div>

            {/* Problem count */}
            <div style={{
              background: 'var(--card)', border: '1px solid var(--border)',
              borderRadius: 16, padding: 16, marginBottom: 16,
            }}>
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10, color: 'var(--text)' }}>
                📋 문제 수
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {PROBLEM_COUNTS.map(c => (
                  <button key={c} onClick={() => setProblemCount(c)} style={{
                    flex: 1, padding: '10px', borderRadius: 12,
                    border: problemCount === c ? '2px solid var(--accent)' : '1.5px solid var(--border)',
                    background: problemCount === c ? 'rgba(139,92,246,0.1)' : 'var(--card)',
                    color: problemCount === c ? 'var(--accent)' : 'var(--text)',
                    fontSize: 14, fontWeight: 700, cursor: 'pointer',
                  }}>{c}문제</button>
                ))}
              </div>
            </div>

            <button onClick={startExam} style={{
              width: '100%', background: 'var(--primary-gradient)', color: 'white',
              border: 'none', borderRadius: 14, padding: '14px', fontSize: 15,
              fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 16px var(--primary-glow)',
            }}>
              시험 시작 🚀
            </button>

            <div style={{ marginTop: 16, textAlign: 'center', fontSize: 11, color: 'var(--text-muted)' }}>
              모든 문제를 풀고 한 번에 채점합니다. 타이머가 끝나면 자동 제출!
            </div>
          </div>
        )}

        {/* ── Loading ── */}
        {phase === 'loading' && (
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <div style={{ fontSize: 48, marginBottom: 16, animation: 'float 2s ease-in-out infinite' }}>📝</div>
            <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 8, color: 'var(--text)' }}>
              시험 문제를 준비 중이에요...
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {problemCount}문제 / {timerMinutes}분 시험
            </div>
            <div style={{
              marginTop: 20, height: 4, background: 'var(--bg2)', borderRadius: 2,
              overflow: 'hidden', maxWidth: 200, margin: '20px auto 0',
            }}>
              <div style={{
                height: '100%', background: 'var(--primary-gradient)',
                animation: 'shimmer 1.5s ease-in-out infinite', width: '50%',
              }} />
            </div>
          </div>
        )}

        {/* ── Exam ── */}
        {phase === 'exam' && problems.length > 0 && (
          <div className="fade-in-up">
            {/* Problem number buttons */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
              {problems.map((_, i) => {
                const answered = answers[i] !== undefined && answers[i] !== ''
                return (
                  <button key={i} onClick={() => setCurrentView(i)} aria-label={`문제 ${i + 1}${answered ? ' (작성 완료)' : ' (미작성)'}`} style={{
                    width: 36, height: 36, borderRadius: 10, fontSize: 12, fontWeight: 700,
                    border: currentView === i ? '2px solid var(--primary)' : '1.5px solid var(--border)',
                    background: currentView === i ? 'var(--primary)' : answered ? 'var(--green-bg)' : 'var(--card)',
                    color: currentView === i ? 'white' : answered ? 'var(--green)' : 'var(--text-muted)',
                    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>{i + 1}</button>
                )
              })}
            </div>

            {/* Current problem */}
            {(() => {
              const p = problems[currentView]
              const isMultipleChoice = !p.type || p.type === 'multiple-choice'
              return (
                <div>
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8,
                  }}>
                    <span style={{ fontSize: 14, fontWeight: 800, color: 'var(--primary)' }}>
                      문제 {currentView + 1}
                    </span>
                    <span style={{
                      fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 8,
                      background: p.difficulty === 'easy' ? 'var(--green-bg)' : p.difficulty === 'hard' ? 'var(--red-bg)' : 'var(--orange-bg)',
                      color: p.difficulty === 'easy' ? 'var(--green)' : p.difficulty === 'hard' ? 'var(--red)' : 'var(--orange)',
                    }}>
                      {p.difficulty === 'easy' ? '쉬움' : p.difficulty === 'hard' ? '어려움' : '보통'}
                    </span>
                    <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                      ({p.points || 10}점)
                    </span>
                  </div>

                  <div style={{
                    background: 'var(--card)', border: '1px solid var(--border)',
                    borderRadius: 16, padding: 16, marginBottom: 16,
                  }}>
                    {p.imageUrl && (
                      <div style={{ marginBottom: 12, textAlign: 'center' }}>
                        <img
                          src={p.imageUrl}
                          alt="문제 이미지"
                          style={{
                            maxWidth: '100%',
                            maxHeight: 300,
                            borderRadius: 8,
                            border: '1px solid var(--border)',
                            background: 'white',
                          }}
                          onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                        />
                      </div>
                    )}
                    <div style={{ fontSize: 14, lineHeight: 1.8, color: 'var(--text)' }}>
                      <MathRenderer text={p.question} />
                    </div>
                  </div>

                  {/* Answer input */}
                  {isMultipleChoice && p.options?.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
                      {p.options.map((opt, i) => (
                        <button key={i} onClick={() => setAnswers(prev => ({ ...prev, [currentView]: i }))}
                          aria-label={`보기 ${i + 1}: ${opt.replace(/\$[^$]*\$/g, '수식')}`}
                          aria-pressed={answers[currentView] === i}
                          style={{
                            textAlign: 'left', padding: '12px 14px', borderRadius: 12,
                            border: answers[currentView] === i ? '2px solid var(--primary)' : '1.5px solid var(--border)',
                            background: answers[currentView] === i ? 'var(--primary-light)' : 'var(--card)',
                            cursor: 'pointer', fontSize: 13, color: 'var(--text)',
                            display: 'flex', alignItems: 'center', gap: 10,
                          }}>
                          <span style={{
                            width: 24, height: 24, borderRadius: '50%',
                            background: answers[currentView] === i ? 'var(--primary)' : 'var(--bg2)',
                            color: answers[currentView] === i ? 'white' : 'var(--text-sec)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: 11, fontWeight: 700, flexShrink: 0,
                          }}>
                            {String.fromCharCode(9312 + i)}
                          </span>
                          <MathRenderer text={opt} />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div style={{ marginBottom: 16 }}>
                      <input
                        type="text"
                        value={String(answers[currentView] || '')}
                        onChange={(e) => setAnswers(prev => ({ ...prev, [currentView]: e.target.value }))}
                        placeholder="답 입력..."
                        style={{
                          width: '100%', padding: '12px', borderRadius: 10,
                          border: '1.5px solid var(--border)', background: 'var(--bg)',
                          color: 'var(--text)', fontSize: 16, fontWeight: 600, outline: 'none',
                        }}
                      />
                    </div>
                  )}

                  {/* Navigation */}
                  <div style={{ display: 'flex', gap: 8 }}>
                    {currentView > 0 && (
                      <button onClick={() => setCurrentView(currentView - 1)} style={{
                        flex: 1, padding: '12px', borderRadius: 12, fontSize: 14, fontWeight: 700,
                        background: 'var(--card)', border: '1.5px solid var(--border)',
                        color: 'var(--text)', cursor: 'pointer',
                      }}>← 이전</button>
                    )}
                    {currentView < problems.length - 1 ? (
                      <button onClick={() => setCurrentView(currentView + 1)} style={{
                        flex: 1, padding: '12px', borderRadius: 12, fontSize: 14, fontWeight: 700,
                        background: 'var(--primary-gradient)', color: 'white',
                        border: 'none', cursor: 'pointer',
                      }}>다음 →</button>
                    ) : (
                      <button onClick={handleSubmit} style={{
                        flex: 1, padding: '12px', borderRadius: 12, fontSize: 14, fontWeight: 700,
                        background: 'linear-gradient(135deg, #10B981, #059669)', color: 'white',
                        border: 'none', cursor: 'pointer',
                      }}>제출하기 ✓</button>
                    )}
                  </div>
                </div>
              )
            })()}
          </div>
        )}

        {/* ── Result ── */}
        {phase === 'result' && (
          <div className="fade-in-up" style={{ textAlign: 'center', padding: '10px 0' }} aria-live="polite" role="status">
            <div style={{ fontSize: 56, marginBottom: 8 }}>{getScoreGrade(accuracy).emoji}</div>
            <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4, color: 'var(--text)' }}>
              시험 결과
            </h2>
            <p style={{
              fontSize: 16, fontWeight: 700, marginBottom: 16,
              color: getScoreGrade(accuracy).color,
            }}>
              {getScoreGrade(accuracy).label}
            </p>

            {/* Score cards */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 16 }}>
              {[
                { label: '점수', value: `${earnedPoints}/${totalPoints}`, color: 'var(--primary)' },
                { label: '정답률', value: `${accuracy}%`, color: getScoreGrade(accuracy).color },
                { label: '맞힌 문제', value: `${correctCount}/${problems.length}`, color: 'var(--green)' },
                { label: '소요 시간', value: formatTime(timeSpent), color: 'var(--accent)' },
              ].map((s, i) => (
                <div key={i} style={{
                  background: 'var(--card)', border: '1px solid var(--border)',
                  borderRadius: 12, padding: '12px 8px',
                }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{s.label}</div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: s.color }}>{s.value}</div>
                </div>
              ))}
            </div>

            {/* Problem-by-problem review */}
            <div style={{ textAlign: 'left', marginBottom: 16 }}>
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8, color: 'var(--text)' }}>
                📋 문제별 결과
              </div>
              {problems.map((p, i) => (
                <details key={i} style={{
                  background: 'var(--card)', border: `1.5px solid ${results[i] ? 'var(--green)' : 'var(--red)'}`,
                  borderRadius: 12, marginBottom: 8, overflow: 'hidden',
                }}>
                  <summary style={{
                    padding: '10px 14px', cursor: 'pointer', fontSize: 13,
                    display: 'flex', alignItems: 'center', gap: 8,
                  }}>
                    <span style={{
                      width: 24, height: 24, borderRadius: '50%', flexShrink: 0,
                      background: results[i] ? 'var(--green-bg)' : 'var(--red-bg)',
                      color: results[i] ? 'var(--green)' : 'var(--red)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 12, fontWeight: 700,
                    }}>
                      {results[i] ? '✓' : '✕'}
                    </span>
                    <span style={{ fontWeight: 600 }}>문제 {i + 1}</span>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 'auto' }}>
                      {results[i] ? `+${XP_PER_DIFFICULTY[p.difficulty]}XP` : '오답'}
                    </span>
                  </summary>
                  <div style={{ padding: '0 14px 14px', fontSize: 13, lineHeight: 1.7 }}>
                    {p.imageUrl && (
                      <div style={{ marginBottom: 8, textAlign: 'center' }}>
                        <img src={p.imageUrl} alt="문제 이미지"
                          style={{ maxWidth: '100%', maxHeight: 200, borderRadius: 8, border: '1px solid var(--border)', background: 'white' }}
                          onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                        />
                      </div>
                    )}
                    <div style={{ marginBottom: 8 }}>
                      <MathRenderer text={p.question} />
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--green)', fontWeight: 600, marginBottom: 4 }}>
                      정답: <MathRenderer text={String(
                        (!p.type || p.type === 'multiple-choice') && p.options?.length
                          ? p.options[p.answer as number] || String(p.answer)
                          : p.answer
                      )} />
                    </div>
                    {!results[i] && (
                      <div style={{ fontSize: 12, color: 'var(--red)', marginBottom: 4 }}>
                        내 답: {(() => {
                          const a = answers[i]
                          if (a === undefined || a === '') return '미작성'
                          if ((!p.type || p.type === 'multiple-choice') && typeof a === 'number') {
                            return p.options[a] || String(a)
                          }
                          return String(a)
                        })()}
                      </div>
                    )}
                    <div style={{
                      background: 'var(--primary-light)', borderLeft: '3px solid var(--primary)',
                      borderRadius: 8, padding: '8px 10px', marginTop: 8, fontSize: 12,
                    }}>
                      <MathRenderer text={p.explanation} />
                    </div>
                  </div>
                </details>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => setPhase('setup')} style={{
                flex: 1, background: 'var(--card)', border: '1.5px solid var(--border)',
                borderRadius: 14, padding: '12px', fontSize: 14, fontWeight: 700,
                cursor: 'pointer', color: 'var(--text)',
              }}>다시 도전</button>
              <button onClick={() => router.push('/wrong-notes')} style={{
                flex: 1, background: 'var(--primary-gradient)', color: 'white',
                border: 'none', borderRadius: 14, padding: '12px', fontSize: 14,
                fontWeight: 700, cursor: 'pointer',
              }}>오답노트 📖</button>
            </div>
          </div>
        )}
      </div>

      <ConfettiEffect active={showConfetti} />
      <AlertDialog open={!!alertMsg} message={alertMsg} onClose={() => setAlertMsg('')} />
      <style>{`.katex{font-size:1em!important}.katex-display{margin:.4em 0!important;overflow-x:auto}`}</style>
      <BottomNav />
    </div>
  )
}
