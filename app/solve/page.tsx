'use client'
import { useState, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import BottomNav from '@/components/BottomNav'
import MathRenderer from '@/components/MathRenderer'
import CameraInput from '@/components/CameraInput'
import { getGrade, compressForAPI } from '@/lib/storage'
import { canUseFeature, incrementUsage, getRemainingUses, isPro } from '@/lib/subscription'
import { useEffect } from 'react'

type Phase = 'capture' | 'solving' | 'result'

interface SolutionStep {
  title: string
  content: string
  checked: boolean
}

export default function SolvePage() {
  const router = useRouter()
  const [grade, setGrade] = useState('')
  const [phase, setPhase] = useState<Phase>('capture')
  const [img, setImg] = useState<string | null>(null)
  const [solution, setSolution] = useState('')
  const [steps, setSteps] = useState<SolutionStep[]>([])
  const [expandedStep, setExpandedStep] = useState<number | null>(null)
  const [remaining, setRemaining] = useState(0)
  const [error, setError] = useState('')
  const [wolframQuery, setWolframQuery] = useState('')
  const [wolframResult, setWolframResult] = useState<any>(null)
  const [wolframLoading, setWolframLoading] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const g = getGrade()
    if (!g) { router.replace('/profile'); return }
    setGrade(g)
    setRemaining(getRemainingUses('photoSolves'))
  }, [router])

  // 이미지 풀이
  const handleCapture = useCallback(async (raw: string) => {
    if (!canUseFeature('photoSolves')) {
      setError('오늘 무료 사진 풀이를 다 사용했어요! Pro로 업그레이드하면 무제한이에요 🚀')
      return
    }

    setPhase('solving')
    setError('')
    setSolution('')
    setSteps([])

    const compressed = await compressForAPI(raw, 1200)
    setImg(compressed)
    incrementUsage('photoSolves')
    setRemaining(getRemainingUses('photoSolves'))

    try {
      const r = await fetch('/api/solve-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: compressed, grade }),
      })
      const d = await r.json()
      if (!r.ok || d.error) throw new Error(d.error || 'AI 오류')

      setSolution(d.solution)

      // 풀이를 단계별로 파싱
      const parsedSteps = parseSteps(d.solution)
      setSteps(parsedSteps)
      if (parsedSteps.length > 0) setExpandedStep(0)

      setPhase('result')
    } catch (e: any) {
      setError(e?.message || '풀이 생성에 실패했어요. 다시 시도해주세요.')
      setPhase('capture')
    }
  }, [grade])

  // Wolfram Alpha 검색
  const handleWolfram = async () => {
    if (!wolframQuery.trim()) return
    if (!canUseFeature('wolframQueries')) {
      setError('오늘 Wolfram Alpha 무료 사용을 다 했어요!')
      return
    }

    setWolframLoading(true)
    setWolframResult(null)
    incrementUsage('wolframQueries')

    try {
      const r = await fetch('/api/wolfram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: wolframQuery }),
      })
      const d = await r.json()
      if (d.needsSetup) {
        setWolframResult({ error: 'Wolfram Alpha API 키가 아직 설정되지 않았어요. 곧 지원 예정!' })
      } else if (d.error) {
        setWolframResult({ error: d.error })
      } else {
        setWolframResult(d)
      }
    } catch {
      setWolframResult({ error: '연결 오류가 발생했어요' })
    } finally {
      setWolframLoading(false)
    }
  }

  const reset = () => {
    setPhase('capture')
    setImg(null)
    setSolution('')
    setSteps([])
    setExpandedStep(null)
    setError('')
  }

  const toggleStep = (i: number) => {
    setExpandedStep(expandedStep === i ? null : i)
  }

  const checkStep = (i: number) => {
    setSteps(prev => prev.map((s, idx) => idx === i ? { ...s, checked: !s.checked } : s))
  }

  return (
    <div style={{ height: '100dvh', display: 'flex', flexDirection: 'column', paddingBottom: 60 }}>
      {/* 헤더 */}
      <header style={{
        padding: '14px 16px',
        background: 'var(--card)',
        borderBottom: '1px solid var(--border)',
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <h1 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text)' }}>📸 사진 풀이</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {!isPro() && (
            <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>
              남은 횟수: {remaining}
            </span>
          )}
          {phase === 'result' && (
            <button onClick={reset} aria-label="새 문제 풀기" style={{
              background: 'var(--bg2)', border: 'none', borderRadius: 8,
              padding: '6px 12px', fontSize: 12, fontWeight: 600, cursor: 'pointer', color: 'var(--text-sec)',
            }}>
              새 문제
            </button>
          )}
        </div>
      </header>

      <div style={{ flex: 1, overflow: 'auto', padding: 16 }} ref={scrollRef}>
        {/* 에러 */}
        {error && (
          <div style={{
            background: 'var(--red-bg)', border: '1px solid var(--red)',
            borderRadius: 12, padding: '12px 14px', marginBottom: 16, fontSize: 13,
            color: 'var(--red)', fontWeight: 600,
          }}>
            {error}
            {error.includes('Pro') && (
              <button onClick={() => router.push('/pricing')} style={{
                display: 'block', marginTop: 8, background: 'var(--primary-gradient)',
                color: 'white', border: 'none', borderRadius: 8, padding: '8px 16px',
                fontSize: 12, fontWeight: 700, cursor: 'pointer',
              }}>
                Pro 알아보기 →
              </button>
            )}
          </div>
        )}

        {/* 촬영 화면 */}
        {phase === 'capture' && (
          <div className="fade-in-up" style={{ textAlign: 'center', padding: '40px 0' }}>
            <div style={{ fontSize: 64, marginBottom: 16, animation: 'float 3s ease-in-out infinite' }}>📷</div>
            <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 8, color: 'var(--text)' }}>
              문제를 찍어봐!
            </h2>
            <p style={{ fontSize: 14, color: 'var(--text-sec)', marginBottom: 24, lineHeight: 1.6 }}>
              수학 문제를 카메라로 촬영하거나<br />사진첩에서 선택하면<br />
              <strong style={{ color: 'var(--primary)' }}>AI가 단계별로 풀어줘요</strong>
            </p>
            <CameraInput onCapture={handleCapture} disabled={!canUseFeature('photoSolves')} />
          </div>
        )}

        {/* 풀이 중 */}
        {phase === 'solving' && (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            {img && (
              <div style={{ marginBottom: 20 }}>
                <img src={img} alt="" style={{
                  width: '80%', maxWidth: 300, borderRadius: 16,
                  border: '2px solid var(--border)', boxShadow: 'var(--shadow)',
                }} />
              </div>
            )}
            <div style={{ fontSize: 48, marginBottom: 16, animation: 'float 2s ease-in-out infinite' }}>🤖</div>
            <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 8, color: 'var(--text)' }}>
              문제를 풀고 있어요...
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              AI가 단계별 풀이를 만들고 있어요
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

        {/* 풀이 결과 */}
        {phase === 'result' && (
          <div className="fade-in-up">
            {/* 문제 이미지 */}
            {img && (
              <div style={{
                background: 'var(--card)', border: '1px solid var(--border)',
                borderRadius: 16, padding: 12, marginBottom: 16,
              }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8 }}>
                  📸 문제 사진
                </div>
                <img src={img} alt="" style={{ width: '100%', borderRadius: 10 }} />
              </div>
            )}

            {/* 단계별 풀이 (펼치기/접기) */}
            {steps.length > 0 ? (
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 15, fontWeight: 800, marginBottom: 12, color: 'var(--text)' }}>
                  📝 단계별 풀이
                </div>
                {steps.map((step, i) => (
                  <div key={i} style={{
                    background: 'var(--card)', border: '1px solid var(--border)',
                    borderRadius: 14, marginBottom: 8, overflow: 'hidden',
                    borderLeft: step.checked ? '3px solid var(--green)' : '3px solid var(--primary)',
                  }}>
                    {/* 단계 헤더 */}
                    <button onClick={() => toggleStep(i)} aria-expanded={expandedStep === i} aria-label={`${step.title} ${expandedStep === i ? '접기' : '펼치기'}`} style={{
                      width: '100%', padding: '12px 14px', display: 'flex',
                      alignItems: 'center', justifyContent: 'space-between',
                      background: 'transparent', border: 'none', cursor: 'pointer',
                      textAlign: 'left',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{
                          width: 26, height: 26, borderRadius: '50%',
                          background: step.checked ? 'var(--green)' : 'var(--primary)',
                          color: 'white', display: 'flex', alignItems: 'center',
                          justifyContent: 'center', fontSize: 12, fontWeight: 700, flexShrink: 0,
                        }}>
                          {step.checked ? '✓' : i + 1}
                        </span>
                        <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>
                          {step.title}
                        </span>
                      </div>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)', transform: expandedStep === i ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}>
                        ▼
                      </span>
                    </button>

                    {/* 단계 내용 */}
                    {expandedStep === i && (
                      <div className="fade-in" style={{ padding: '0 14px 14px', fontSize: 13, lineHeight: 1.8 }}>
                        <MathRenderer text={step.content} />
                        <button onClick={() => checkStep(i)} aria-pressed={step.checked} aria-label={`${step.title} 이해 체크`} style={{
                          marginTop: 10, padding: '6px 14px', borderRadius: 20,
                          border: step.checked ? '2px solid var(--green)' : '1.5px solid var(--border)',
                          background: step.checked ? 'var(--green-bg)' : 'var(--card)',
                          color: step.checked ? 'var(--green)' : 'var(--text-sec)',
                          fontSize: 12, fontWeight: 600, cursor: 'pointer',
                        }}>
                          {step.checked ? '✅ 이해 완료' : '이해했어요 ✓'}
                        </button>
                      </div>
                    )}
                  </div>
                ))}

                {/* 힌트 버튼 */}
                {expandedStep !== null && expandedStep < steps.length - 1 && (
                  <button onClick={() => setExpandedStep((expandedStep ?? 0) + 1)} style={{
                    width: '100%', padding: '10px', borderRadius: 12,
                    background: 'var(--primary-light)', border: '1px solid var(--primary)',
                    color: 'var(--primary)', fontSize: 13, fontWeight: 700,
                    cursor: 'pointer', marginTop: 4,
                  }}>
                    💡 다음 단계만 보기
                  </button>
                )}
              </div>
            ) : (
              /* 단계 파싱 실패 시 전체 풀이 */
              <div style={{
                background: 'var(--card)', border: '1px solid var(--border)',
                borderRadius: 16, padding: 16, marginBottom: 16, fontSize: 14, lineHeight: 1.8,
              }}>
                <MathRenderer text={solution} />
              </div>
            )}

            {/* Wolfram Alpha 섹션 */}
            <div style={{
              background: 'var(--card)', border: '1px solid var(--border)',
              borderRadius: 16, padding: 16, marginBottom: 16,
            }}>
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10, color: 'var(--text)', display: 'flex', alignItems: 'center', gap: 6 }}>
                🔬 Wolfram Alpha로 검증
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <input
                  value={wolframQuery}
                  onChange={(e) => setWolframQuery(e.target.value)}
                  placeholder="수식 입력 (예: x^2 + 3x + 2 = 0)"
                  aria-label="Wolfram Alpha 수식 입력"
                  onKeyDown={(e) => { if (e.key === 'Enter') handleWolfram() }}
                  style={{
                    flex: 1, padding: '10px 12px', borderRadius: 10,
                    border: '1.5px solid var(--border)', background: 'var(--bg)',
                    fontSize: 13, color: 'var(--text)', outline: 'none',
                  }}
                />
                <button onClick={handleWolfram} disabled={wolframLoading} aria-label="Wolfram Alpha 검색" style={{
                  padding: '10px 16px', borderRadius: 10,
                  background: 'var(--primary-gradient)', color: 'white',
                  border: 'none', fontSize: 13, fontWeight: 700, cursor: 'pointer',
                  opacity: wolframLoading ? 0.6 : 1,
                }}>
                  {wolframLoading ? '⏳' : '검색'}
                </button>
              </div>

              {wolframResult && (
                <div style={{ marginTop: 12 }}>
                  {wolframResult.error ? (
                    <div style={{ fontSize: 12, color: 'var(--orange)', fontWeight: 600 }}>
                      ⚠️ {wolframResult.error}
                    </div>
                  ) : (
                    <div style={{ fontSize: 13, lineHeight: 1.7 }}>
                      {wolframResult.input && (
                        <div style={{ marginBottom: 8 }}>
                          <span style={{ fontWeight: 700, color: 'var(--text-muted)', fontSize: 11 }}>입력:</span>
                          <div style={{ color: 'var(--text)' }}>{wolframResult.input}</div>
                        </div>
                      )}
                      {wolframResult.solution && (
                        <div style={{ marginBottom: 8, padding: '8px 12px', background: 'var(--green-bg)', borderRadius: 8, borderLeft: '3px solid var(--green)' }}>
                          <span style={{ fontWeight: 700, color: 'var(--green)', fontSize: 11 }}>결과:</span>
                          <div style={{ color: 'var(--text)', fontWeight: 600 }}>{wolframResult.solution}</div>
                        </div>
                      )}
                      {wolframResult.steps && (
                        <div style={{ marginBottom: 8 }}>
                          <span style={{ fontWeight: 700, color: 'var(--text-muted)', fontSize: 11 }}>단계별 풀이:</span>
                          <pre style={{ fontSize: 12, whiteSpace: 'pre-wrap', color: 'var(--text)' }}>{wolframResult.steps}</pre>
                        </div>
                      )}
                      {wolframResult.graph && (
                        <div style={{ marginBottom: 8 }}>
                          <span style={{ fontWeight: 700, color: 'var(--text-muted)', fontSize: 11 }}>그래프:</span>
                          <img src={wolframResult.graph} alt="Graph" style={{ width: '100%', borderRadius: 8, marginTop: 4 }} />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 채팅으로 더 질문하기 */}
            <button onClick={() => router.push('/learn')} style={{
              width: '100%', padding: '14px', borderRadius: 14,
              background: 'var(--primary-gradient)', color: 'white',
              border: 'none', fontSize: 15, fontWeight: 700, cursor: 'pointer',
              boxShadow: '0 4px 16px var(--primary-glow)',
            }}>
              💬 이 문제에 대해 더 질문하기
            </button>
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  )
}

// 풀이 텍스트를 단계별로 파싱
function parseSteps(text: string): { title: string; content: string; checked: boolean }[] {
  const steps: { title: string; content: string; checked: boolean }[] = []

  // ```step 블록 파싱
  const stepRegex = /```step\n?([\s\S]*?)```/g
  let match
  let stepNum = 1

  while ((match = stepRegex.exec(text)) !== null) {
    const content = match[1].trim()
    const lines = content.split('\n')
    let title = `${stepNum}단계`
    let body = content

    // 첫 줄이 "N단계:" 형식인지 확인
    if (lines[0].match(/^\d+단계[\s:：]/)) {
      title = lines[0].replace(/[\s:：]+$/, '')
      body = lines.slice(1).join('\n').trim()
    }

    steps.push({ title, content: body, checked: false })
    stepNum++
  }

  // ```step 블록이 없으면 "N단계" 패턴으로 분리
  if (steps.length === 0) {
    const parts = text.split(/(?=\d+단계[\s:：])/)
    for (const part of parts) {
      const trimmed = part.trim()
      if (!trimmed) continue
      const lineMatch = trimmed.match(/^(\d+단계[\s:：]*.+?)[\n\r]/)
      if (lineMatch) {
        steps.push({
          title: lineMatch[1].replace(/[\s:：]+$/, '').trim(),
          content: trimmed.replace(lineMatch[0], '').trim(),
          checked: false,
        })
      }
    }
  }

  // 그래도 없으면 전체를 하나의 단계로
  if (steps.length === 0 && text.trim()) {
    steps.push({ title: '풀이', content: text.trim(), checked: false })
  }

  return steps
}
