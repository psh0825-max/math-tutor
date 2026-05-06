'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import BottomNav from '@/components/BottomNav'
import MathRenderer from '@/components/MathRenderer'
import { BadgePopup } from '@/components/AchievementCard'
import { getGrade } from '@/lib/storage'
import { getStats, addXP, recordPractice } from '@/lib/gamification'
import { GRADES, TOPICS, XP_PER_DIFFICULTY, BadgeDef } from '@/lib/constants'
import { addWrongNote } from '@/lib/wrong-notes'
import { logPractice, getRecommendedTopics } from '@/lib/analytics'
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

type ProblemTypeOption = 'mixed' | 'multiple-choice' | 'short-answer' | 'fill-blank'
type Phase = 'select' | 'loading' | 'quiz' | 'result'

export default function PracticePage() {
  const router = useRouter()
  const [grade, setGrade] = useState('')
  const [topic, setTopic] = useState('')
  const [problemType, setProblemType] = useState<ProblemTypeOption>('mixed')
  const [phase, setPhase] = useState<Phase>('select')
  const [userAnswer, setUserAnswer] = useState('')
  const [problems, setProblems] = useState<Problem[]>([])
  const [currentIdx, setCurrentIdx] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [showAnswer, setShowAnswer] = useState(false)
  const [results, setResults] = useState<boolean[]>([])
  const [stats, setStats] = useState(getStats())
  const [newBadge, setNewBadge] = useState<BadgeDef | null>(null)
  const [showConfetti, setShowConfetti] = useState(false)
  const [practiceStartTime, setPracticeStartTime] = useState(0)
  const [alertMsg, setAlertMsg] = useState('')

  useEffect(() => {
    const g = getGrade()
    if (!g) { router.replace('/profile'); return }
    setGrade(g)
    setStats(getStats())
  }, [router])

  const topics = TOPICS[grade] || []
  const currentProblem = problems[currentIdx]
  const diffLabel = { easy: '쉬움 ⭐', medium: '보통 ⭐⭐', hard: '어려움 ⭐⭐⭐' }
  const diffColor = { easy: 'var(--green)', medium: 'var(--orange)', hard: 'var(--red)' }

  const generateProblems = async () => {
    setPhase('loading')
    try {
      const r = await fetch('/api/practice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ grade, topic, problemType, mode: 'hybrid' }),
      })
      const data = await r.json()
      if (!r.ok || data.error) throw new Error(data.error)
      setProblems(data.problems)
      setCurrentIdx(0)
      setResults([])
      setSelected(null)
      setShowAnswer(false)
      setPracticeStartTime(Date.now())
      setPhase('quiz')
    } catch (e: any) {
      setAlertMsg(e?.message || '문제 생성에 실패했어요.')
      setPhase('select')
    }
  }

  const checkAnswer = () => {
    const isMultipleChoice = !currentProblem.type || currentProblem.type === 'multiple-choice'
    if (isMultipleChoice && selected === null) return
    if (!isMultipleChoice && !userAnswer.trim()) return
    setShowAnswer(true)
    let correct = false
    if (isMultipleChoice) {
      correct = selected === currentProblem.answer
    } else {
      const ans = String(currentProblem.answer).trim().toLowerCase().replace(/\s/g, '')
      const usr = userAnswer.trim().toLowerCase().replace(/\s/g, '')
      correct = ans === usr
    }
    setResults([...results, correct])

    if (correct) {
      const xp = XP_PER_DIFFICULTY[currentProblem.difficulty]
      const result = addXP(xp)
      setStats(result.stats)
      if (result.newBadges.length > 0) setNewBadge(result.newBadges[0])
    } else {
      // 오답노트에 자동 저장
      const topicInfo = topics.find((t) => t.id === topic)
      addWrongNote({
        question: currentProblem.question,
        userAnswer: isMultipleChoice
          ? (selected !== null && currentProblem.options[selected]) || '미선택'
          : userAnswer,
        correctAnswer: isMultipleChoice
          ? currentProblem.options[currentProblem.answer as number] || String(currentProblem.answer)
          : String(currentProblem.answer),
        explanation: currentProblem.explanation,
        topic: topic || 'mixed',
        topicLabel: topicInfo?.label || '종합',
        difficulty: currentProblem.difficulty,
        grade,
        createdAt: Date.now(),
      })
    }
  }

  const nextProblem = () => {
    if (currentIdx + 1 >= problems.length) {
      // 연습 완료
      const practiceResult = recordPractice(problems.length)
      setStats(practiceResult.stats)
      if (practiceResult.newBadges.length > 0) setNewBadge(practiceResult.newBadges[0])

      // 학습 분석 로그
      const topicInfo = topics.find((t) => t.id === topic)
      const correctCount = [...results, results[results.length - 1] ?? false].filter(Boolean).length
      logPractice({
        topic: topic || 'mixed',
        topicLabel: topicInfo?.label || '종합',
        grade,
        correct: correctCount,
        total: problems.length,
        xpEarned: problems.reduce((sum, p, i) => results[i] ? sum + XP_PER_DIFFICULTY[p.difficulty] : sum, 0),
        timeSpent: Math.round((Date.now() - practiceStartTime) / 1000),
      })

      // 전문 맞으면 confetti
      if (results.filter(Boolean).length === problems.length) {
        setShowConfetti(true)
        setTimeout(() => setShowConfetti(false), 3000)
      }

      setPhase('result')
    } else {
      setCurrentIdx(currentIdx + 1)
      setSelected(null)
      setUserAnswer('')
      setShowAnswer(false)
    }
  }

  const recommended = grade ? getRecommendedTopics(grade) : []
  const gradeInfo = GRADES.find((g) => g.id === grade)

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
          <h1 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text)' }}>✏️ 연습문제</h1>
          {phase === 'quiz' && (
            <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>
              {currentIdx + 1} / {problems.length}
            </span>
          )}
        </div>
      </header>

      <div style={{ flex: 1, overflow: 'auto', padding: 16 }}>
        {/* ── 단원 선택 ── */}
        {phase === 'select' && (
          <div className="fade-in-up">
            <div
              style={{
                background: 'var(--card)',
                border: '1px solid var(--border)',
                borderRadius: 16,
                padding: 16,
                marginBottom: 16,
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10, color: 'var(--text)' }}>
                {gradeInfo?.emoji} {gradeInfo?.label} 단원 선택
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {topics.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTopic(t.id)}
                    aria-label={`단원 선택: ${t.label}`}
                    aria-pressed={topic === t.id}
                    style={{
                      padding: '8px 14px',
                      borderRadius: 20,
                      border: topic === t.id ? '2px solid var(--primary)' : '1.5px solid var(--border)',
                      background: topic === t.id ? 'var(--primary-light)' : 'var(--card)',
                      color: topic === t.id ? 'var(--primary)' : 'var(--text)',
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}
                  >
                    {t.label}
                  </button>
                ))}
                <button
                  onClick={() => setTopic('')}
                  style={{
                    padding: '8px 14px',
                    borderRadius: 20,
                    border: !topic ? '2px solid var(--primary)' : '1.5px solid var(--border)',
                    background: !topic ? 'var(--primary-light)' : 'var(--card)',
                    color: !topic ? 'var(--primary)' : 'var(--text)',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  🎲 종합
                </button>
              </div>
            </div>

            {/* 문제 유형 선택 */}
            <div
              style={{
                background: 'var(--card)',
                border: '1px solid var(--border)',
                borderRadius: 16,
                padding: 16,
                marginBottom: 16,
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10, color: 'var(--text)' }}>
                📝 문제 유형
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {([
                  { id: 'mixed', label: '🎲 혼합', desc: '객관식+주관식+빈칸' },
                  { id: 'multiple-choice', label: '✅ 객관식', desc: '4지선다' },
                  { id: 'short-answer', label: '✍️ 주관식', desc: '단답형' },
                  { id: 'fill-blank', label: '📝 빈칸채우기', desc: '빈칸 완성' },
                ] as { id: ProblemTypeOption; label: string; desc: string }[]).map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setProblemType(t.id)}
                    style={{
                      padding: '8px 14px',
                      borderRadius: 20,
                      border: problemType === t.id ? '2px solid var(--accent)' : '1.5px solid var(--border)',
                      background: problemType === t.id ? 'rgba(139,92,246,0.1)' : 'var(--card)',
                      color: problemType === t.id ? 'var(--accent)' : 'var(--text)',
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 추천 연습 */}
            {recommended.length > 0 && (
              <div
                style={{
                  background: 'var(--card)',
                  border: '1px solid var(--border)',
                  borderRadius: 16,
                  padding: 16,
                  marginBottom: 16,
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10, color: 'var(--accent)' }}>
                  🎯 추천 연습
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {recommended.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => { setTopic(r.id); }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 12px',
                        borderRadius: 12,
                        border: topic === r.id ? '2px solid var(--accent)' : '1px solid var(--border)',
                        background: topic === r.id ? 'rgba(139,92,246,0.08)' : 'var(--card)',
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{r.label}</span>
                      <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{r.reason}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={generateProblems}
              style={{
                width: '100%',
                background: 'var(--primary-gradient)',
                color: 'white',
                border: 'none',
                borderRadius: 14,
                padding: '14px',
                fontSize: 15,
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 4px 16px var(--primary-glow)',
              }}
            >
              문제 생성하기 🚀
            </button>

            <div style={{ marginTop: 20, textAlign: 'center' }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                AI가 난이도별 3문제를 자동 생성합니다
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                ⭐ 쉬움 +{XP_PER_DIFFICULTY.easy}XP · ⭐⭐ 보통 +{XP_PER_DIFFICULTY.medium}XP · ⭐⭐⭐ 어려움 +{XP_PER_DIFFICULTY.hard}XP
              </div>
            </div>
          </div>
        )}

        {/* ── 로딩 ── */}
        {phase === 'loading' && (
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <div style={{ fontSize: 48, marginBottom: 16, animation: 'float 2s ease-in-out infinite' }}>
              🤖
            </div>
            <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 8, color: 'var(--text)' }}>
              문제를 만들고 있어요...
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              AI가 맞춤 문제를 생성 중이에요
            </div>
            <div
              style={{
                marginTop: 20,
                height: 4,
                background: 'var(--bg2)',
                borderRadius: 2,
                overflow: 'hidden',
                maxWidth: 200,
                margin: '20px auto 0',
              }}
            >
              <div
                style={{
                  height: '100%',
                  background: 'var(--primary-gradient)',
                  animation: 'shimmer 1.5s ease-in-out infinite',
                  width: '50%',
                }}
              />
            </div>
          </div>
        )}

        {/* ── 문제 풀기 ── */}
        {phase === 'quiz' && currentProblem && (
          <div className="fade-in-up">
            {/* 진행바 */}
            <div style={{ display: 'flex', gap: 4, marginBottom: 16 }}>
              {problems.map((_, i) => (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    height: 4,
                    borderRadius: 2,
                    background:
                      i < currentIdx
                        ? results[i]
                          ? 'var(--green)'
                          : 'var(--red)'
                        : i === currentIdx
                        ? 'var(--primary)'
                        : 'var(--bg2)',
                    transition: 'background 0.3s',
                  }}
                />
              ))}
            </div>

            {/* 난이도 */}
            <div style={{ marginBottom: 12 }}>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: diffColor[currentProblem.difficulty],
                  background: `${diffColor[currentProblem.difficulty]}15`,
                  padding: '3px 10px',
                  borderRadius: 10,
                }}
              >
                {diffLabel[currentProblem.difficulty]}
              </span>
            </div>

            {/* 문제 */}
            <div
              style={{
                background: 'var(--card)',
                border: '1px solid var(--border)',
                borderRadius: 16,
                padding: 16,
                marginBottom: 16,
              }}
            >
              {currentProblem.imageUrl && (
                <div style={{ marginBottom: 12, textAlign: 'center' }}>
                  <img
                    src={currentProblem.imageUrl}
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
                <MathRenderer text={currentProblem.question} />
              </div>
            </div>

            {/* 답변 영역 */}
            {(!currentProblem.type || currentProblem.type === 'multiple-choice') && currentProblem.options?.length > 0 ? (
              /* 객관식 보기 */
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
                {currentProblem.options.map((opt, i) => {
                  const isSelected = selected === i
                  const isCorrect = showAnswer && i === currentProblem.answer
                  const isWrong = showAnswer && isSelected && i !== currentProblem.answer

                  let bg = 'var(--card)'
                  let border = '1.5px solid var(--border)'
                  if (isSelected && !showAnswer) {
                    bg = 'var(--primary-light)'
                    border = '2px solid var(--primary)'
                  }
                  if (isCorrect) {
                    bg = 'var(--green-bg)'
                    border = '2px solid var(--green)'
                  }
                  if (isWrong) {
                    bg = 'var(--red-bg)'
                    border = '2px solid var(--red)'
                  }

                  return (
                    <button
                      key={i}
                      onClick={() => !showAnswer && setSelected(i)}
                      disabled={showAnswer}
                      aria-label={`보기 ${i + 1}: ${opt.replace(/\$[^$]*\$/g, '수식')}`}
                      aria-pressed={selected === i}
                      style={{
                        textAlign: 'left',
                        padding: '12px 14px',
                        borderRadius: 12,
                        border,
                        background: bg,
                        cursor: showAnswer ? 'default' : 'pointer',
                        fontSize: 13,
                        color: 'var(--text)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        transition: 'all 0.2s',
                      }}
                    >
                      <span
                        style={{
                          width: 24,
                          height: 24,
                          borderRadius: '50%',
                          background: isSelected ? 'var(--primary)' : 'var(--bg2)',
                          color: isSelected ? 'white' : 'var(--text-sec)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 11,
                          fontWeight: 700,
                          flexShrink: 0,
                        }}
                      >
                        {isCorrect ? '✓' : isWrong ? '✕' : String.fromCharCode(9312 + i)}
                      </span>
                      <MathRenderer text={opt} />
                    </button>
                  )
                })}
              </div>
            ) : (
              /* 주관식 / 빈칸채우기 / 서술형 */
              <div style={{ marginBottom: 16 }}>
                <div style={{
                  background: 'var(--card)',
                  border: showAnswer
                    ? `2px solid ${String(currentProblem.answer).trim().toLowerCase().replace(/\s/g,'') === userAnswer.trim().toLowerCase().replace(/\s/g,'') ? 'var(--green)' : 'var(--red)'}`
                    : '1.5px solid var(--border)',
                  borderRadius: 12,
                  padding: 14,
                }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 8 }}>
                    {currentProblem.type === 'fill-blank' ? '📝 빈칸에 들어갈 답을 입력하세요' :
                     currentProblem.type === 'descriptive' ? '✍️ 풀이와 답을 작성하세요' :
                     '✍️ 답을 입력하세요'}
                  </div>
                  <input
                    type="text"
                    value={userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value)}
                    disabled={showAnswer}
                    placeholder="답 입력..."
                    onKeyDown={(e) => { if (e.key === 'Enter' && !showAnswer) checkAnswer() }}
                    style={{
                      width: '100%',
                      padding: '12px',
                      borderRadius: 10,
                      border: '1.5px solid var(--border)',
                      background: 'var(--bg)',
                      color: 'var(--text)',
                      fontSize: 16,
                      fontWeight: 600,
                      outline: 'none',
                    }}
                  />
                  {showAnswer && (
                    <div style={{ marginTop: 10, fontSize: 13, fontWeight: 600 }}>
                      <span style={{ color: 'var(--green)' }}>정답: </span>
                      <MathRenderer text={String(currentProblem.answer)} />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 해설 */}
            {showAnswer && (
              <div
                className="fade-in-up"
                style={{
                  background: 'var(--primary-light)',
                  borderLeft: '3px solid var(--primary)',
                  borderRadius: 12,
                  padding: '12px 14px',
                  marginBottom: 16,
                  fontSize: 13,
                  lineHeight: 1.7,
                }}
              >
                <div style={{ fontSize: 11, fontWeight: 700, marginBottom: 4, color: 'var(--primary)' }}>
                  📝 해설
                </div>
                <MathRenderer text={currentProblem.explanation} />
                {selected === currentProblem.answer && (
                  <div style={{ marginTop: 8, fontSize: 12, color: 'var(--green)', fontWeight: 700 }}>
                    ✅ 정답! +{XP_PER_DIFFICULTY[currentProblem.difficulty]} XP
                  </div>
                )}
              </div>
            )}

            {/* 버튼 */}
            {!showAnswer ? (
              (() => {
                const isMulti = !currentProblem.type || currentProblem.type === 'multiple-choice'
                const canSubmit = isMulti ? selected !== null : userAnswer.trim() !== ''
                return (
                  <button
                    onClick={checkAnswer}
                    disabled={!canSubmit}
                    style={{
                      width: '100%',
                      background: canSubmit ? 'var(--primary-gradient)' : 'var(--bg2)',
                      color: canSubmit ? 'white' : 'var(--text-muted)',
                      border: 'none',
                      borderRadius: 14,
                      padding: '14px',
                      fontSize: 15,
                      fontWeight: 700,
                      cursor: canSubmit ? 'pointer' : 'not-allowed',
                    }}
                  >
                    정답 확인 ✓
                  </button>
                )
              })()
            ) : (
              <button
                onClick={nextProblem}
                style={{
                  width: '100%',
                  background: 'var(--primary-gradient)',
                  color: 'white',
                  border: 'none',
                  borderRadius: 14,
                  padding: '14px',
                  fontSize: 15,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {currentIdx + 1 >= problems.length ? '결과 보기 🎯' : '다음 문제 →'}
              </button>
            )}
          </div>
        )}

        {/* ── 결과 ── */}
        {phase === 'result' && (
          <div className="fade-in-up" style={{ textAlign: 'center', padding: '20px 0' }} aria-live="polite" role="status">
            <div style={{ fontSize: 56, marginBottom: 12 }}>
              {results.filter(Boolean).length === results.length ? '🎉' : '💪'}
            </div>
            <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4, color: 'var(--text)' }}>
              연습 완료!
            </h2>
            <p style={{ fontSize: 14, color: 'var(--text-sec)', marginBottom: 20 }}>
              {results.filter(Boolean).length} / {results.length} 정답
            </p>

            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 20 }}>
              {results.map((correct, i) => (
                <div
                  key={i}
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 12,
                    background: correct ? 'var(--green-bg)' : 'var(--red-bg)',
                    border: `2px solid ${correct ? 'var(--green)' : 'var(--red)'}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 16,
                  }}
                >
                  {correct ? '✓' : '✕'}
                </div>
              ))}
            </div>

            <div
              style={{
                background: 'var(--card)',
                border: '1px solid var(--border)',
                borderRadius: 16,
                padding: 16,
                marginBottom: 20,
              }}
            >
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>획득 XP</div>
              <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--primary)' }}>
                +
                {problems.reduce(
                  (sum, p, i) =>
                    results[i] ? sum + XP_PER_DIFFICULTY[p.difficulty] : sum,
                  0
                )}
                XP
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={() => setPhase('select')}
                style={{
                  flex: 1,
                  background: 'var(--card)',
                  border: '1.5px solid var(--border)',
                  borderRadius: 14,
                  padding: '12px',
                  fontSize: 14,
                  fontWeight: 700,
                  cursor: 'pointer',
                  color: 'var(--text)',
                }}
              >
                다시 풀기
              </button>
              <button
                onClick={generateProblems}
                style={{
                  flex: 1,
                  background: 'var(--primary-gradient)',
                  color: 'white',
                  border: 'none',
                  borderRadius: 14,
                  padding: '12px',
                  fontSize: 14,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                새 문제 🚀
              </button>
            </div>
          </div>
        )}
      </div>

      {newBadge && <BadgePopup badge={newBadge} onClose={() => setNewBadge(null)} />}
      <ConfettiEffect active={showConfetti} />
      <AlertDialog open={!!alertMsg} message={alertMsg} onClose={() => setAlertMsg('')} />

      <style>{`
        .katex{font-size:1em!important}
        .katex-display{margin:.4em 0!important;overflow-x:auto}
      `}</style>

      <BottomNav />
    </div>
  )
}
