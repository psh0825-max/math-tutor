'use client'
import { useState, useRef, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import BottomNav from '@/components/BottomNav'
import ChatBubble, { TypingIndicator } from '@/components/ChatBubble'
import CameraInput, { InlineCameraButtons } from '@/components/CameraInput'
import { BadgePopup } from '@/components/AchievementCard'
import LevelBar from '@/components/LevelBar'
import { getGrade, getHistory, saveToHistory, compressImage, compressForAPI } from '@/lib/storage'
import { getStats, recordSolve, getDailyUsage, incrementDailyUsage, updateStreak } from '@/lib/gamification'
import { GRADES, QUICK_REPLIES, DAILY_FREE_LIMIT, BadgeDef } from '@/lib/constants'
import { stripForVoice } from '@/components/MathRenderer'
import { AlertDialog } from '@/components/ConfirmDialog'

interface Msg {
  role: 'user' | 'ai'
  text: string
  ts: number
}

export default function LearnPage() {
  const router = useRouter()
  const [grade, setGrade] = useState('')
  const [img, setImg] = useState<string | null>(null)
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [imgBig, setImgBig] = useState(false)
  const [stats, setStats] = useState(getStats())
  const [usage, setUsage] = useState(0)
  const [newBadge, setNewBadge] = useState<BadgeDef | null>(null)
  const [startTime, setStartTime] = useState<number>(0)
  const [alertMsg, setAlertMsg] = useState('')
  const endRef = useRef<HTMLDivElement>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    const g = getGrade()
    if (!g) { router.replace('/profile'); return }
    setGrade(g)
    setStats(getStats())
    setUsage(getDailyUsage())
    updateStreak()
  }, [router])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [msgs, busy])

  // ── TTS ──
  const ttsPlay = useCallback(async (text: string) => {
    const clean = stripForVoice(text)
    if (!clean) return
    try {
      const r = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: clean }),
      })
      if (!r.ok) return
      const blob = await r.blob()
      const url = URL.createObjectURL(blob)
      if (audioRef.current) audioRef.current.pause()
      const a = new Audio(url)
      audioRef.current = a
      a.onended = () => URL.revokeObjectURL(url)
      a.onerror = () => URL.revokeObjectURL(url)
      a.play().catch(() => {})
    } catch {}
  }, [])

  // ── Send ──
  const send = useCallback(
    async (text: string, imageData?: string) => {
      if (busy) return
      setBusy(true)
      const newMsgs: Msg[] = [...msgs, { role: 'user', text, ts: Date.now() }]
      setMsgs(newMsgs)
      setInput('')

      try {
        const history = msgs.map((m) => ({
          role: m.role === 'user' ? 'user' : 'model',
          parts: [{ text: m.text }],
        }))
        const body: any = { message: text, history, grade }
        if (imageData) body.image = imageData

        const r = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        })
        const d = await r.json()
        if (!r.ok || d.error) throw new Error(d.error || 'AI 오류')

        const all: Msg[] = [...newMsgs, { role: 'ai', text: d.response, ts: Date.now() }]
        setMsgs(all)
        ttsPlay(d.response)

        // 첫 AI 응답 → 기록 저장 + 게이미피케이션
        if (msgs.filter((m) => m.role === 'ai').length === 0 && img) {
          const thumb = await compressImage(img, 160)
          saveToHistory({
            id: Date.now().toString(36),
            image: thumb,
            grade,
            firstMsg: d.response.slice(0, 100),
            messages: all.map((m) => ({ role: m.role, text: m.text })),
            createdAt: Date.now(),
          })

          // XP + 배지
          const elapsed = (Date.now() - startTime) / 1000 / 60
          const result = recordSolve({
            isPhoto: !!imageData,
            isSpeedSolve: elapsed < 5,
            xpAmount: 20,
          })
          setStats(result.stats)
          if (result.newBadges.length > 0) {
            setNewBadge(result.newBadges[0])
          }
        }
      } catch (e: any) {
        setMsgs((p) => [
          ...p,
          { role: 'ai', text: `😅 ${e?.message || '오류가 났어. 다시 시도해줘!'}`, ts: Date.now() },
        ])
      } finally {
        setBusy(false)
      }
    },
    [busy, msgs, grade, img, ttsPlay, startTime]
  )

  // ── 이미지 처리 ──
  const handleCapture = useCallback(
    async (raw: string) => {
      if (getDailyUsage() >= DAILY_FREE_LIMIT) {
        setAlertMsg(`오늘 무료 ${DAILY_FREE_LIMIT}문제를 다 사용했어요!`)
        return
      }
      const compressed = await compressForAPI(raw, 1200)
      setImg(compressed)
      setMsgs([])
      setImgBig(false)
      setStartTime(Date.now())
      setUsage(incrementDailyUsage())
      send('이 수학 문제를 봐줘! 어떤 유형의 문제인지 알려주고, 풀이의 첫 단계를 힌트로 줘.', compressed)
    },
    [send]
  )

  const reset = () => {
    setImg(null)
    setMsgs([])
    setImgBig(false)
    if (audioRef.current) audioRef.current.pause()
  }

  const gradeInfo = GRADES.find((g) => g.id === grade)

  return (
    <div style={{ height: '100dvh', display: 'flex', flexDirection: 'column', paddingBottom: 60 }}>
      {/* 헤더 */}
      <header
        style={{
          padding: '8px 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'var(--card)',
          borderBottom: '1px solid var(--border)',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 10,
              background: 'var(--primary-gradient)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: 16,
            }}
          >
            👩‍🏫
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--text)' }}>수학친구</div>
            <div style={{ fontSize: 9, color: 'var(--text-muted)' }}>
              {gradeInfo?.emoji} {gradeInfo?.label} · {usage}/{DAILY_FREE_LIMIT}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <LevelBar stats={stats} compact />
          {img && (
            <button
              onClick={reset}
              style={{
                background: 'var(--bg2)',
                border: 'none',
                borderRadius: 8,
                padding: '4px 8px',
                fontSize: 12,
                cursor: 'pointer',
                color: 'var(--text-sec)',
              }}
            >
              ✕
            </button>
          )}
        </div>
      </header>

      {/* 이미지 없음 → 촬영 화면 */}
      {!img && (
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: 56, marginBottom: 16, animation: 'float 3s ease-in-out infinite' }}>
            📷
          </div>
          <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 8, color: 'var(--text)' }}>
            문제를 찍어봐!
          </h2>
          <p style={{ fontSize: 13, color: 'var(--text-sec)', marginBottom: 24 }}>
            카메라로 촬영하거나 사진첩에서 선택하세요
          </p>
          <CameraInput onCapture={handleCapture} disabled={usage >= DAILY_FREE_LIMIT} />
          {usage >= DAILY_FREE_LIMIT && (
            <p style={{ marginTop: 16, fontSize: 12, color: 'var(--red)', fontWeight: 600 }}>
              오늘 무료 {DAILY_FREE_LIMIT}문제를 다 사용했어요
            </p>
          )}
        </div>
      )}

      {/* 채팅 화면 */}
      {img && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* 이미지 바 */}
          {!imgBig && (
            <div
              onClick={() => setImgBig(true)}
              style={{
                flexShrink: 0,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '6px 14px',
                background: 'var(--card)',
                borderBottom: '1px solid var(--border)',
                cursor: 'pointer',
              }}
            >
              <img
                src={img}
                alt=""
                style={{ width: 40, height: 40, borderRadius: 8, objectFit: 'cover' }}
              />
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-sec)' }}>
                📸 문제 사진 · 탭해서 크게
              </span>
            </div>
          )}
          {imgBig && (
            <div
              className="scale-in"
              style={{
                flexShrink: 0,
                maxHeight: '42%',
                overflow: 'auto',
                background: 'var(--bg2)',
                borderBottom: '1px solid var(--border)',
                position: 'relative',
              }}
            >
              <button
                onClick={() => setImgBig(false)}
                style={{
                  position: 'sticky',
                  top: 6,
                  float: 'right',
                  width: 28,
                  height: 28,
                  borderRadius: 14,
                  background: 'rgba(0,0,0,.5)',
                  color: 'white',
                  border: 'none',
                  fontSize: 13,
                  cursor: 'pointer',
                  margin: '6px 8px 0 0',
                  zIndex: 2,
                }}
              >
                ✕
              </button>
              <div style={{ padding: 10 }}>
                <img src={img} alt="" style={{ width: '100%', borderRadius: 10 }} />
              </div>
            </div>
          )}

          {/* 메시지 */}
          <div style={{ flex: 1, overflow: 'auto', padding: '10px 12px' }} aria-live="polite" role="log" aria-label="대화 메시지">
            {msgs.map((m, i) => (
              <ChatBubble key={i} role={m.role} text={m.text} />
            ))}
            {busy && <TypingIndicator />}
            <div ref={endRef} />
          </div>

          {/* 입력 */}
          <div
            style={{
              flexShrink: 0,
              borderTop: '1px solid var(--border)',
              background: 'var(--card)',
              padding: '6px 10px',
            }}
          >
            <div
              style={{
                display: 'flex',
                gap: 5,
                marginBottom: 6,
                overflowX: 'auto',
              }}
            >
              {QUICK_REPLIES.map((q) => (
                <button
                  key={q.message}
                  onClick={() => send(q.message)}
                  disabled={busy || msgs.length === 0}
                  aria-label={`빠른 답장: ${q.label}`}
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    padding: '5px 10px',
                    borderRadius: 16,
                    border: 'none',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    background: 'var(--primary-light)',
                    color: 'var(--primary)',
                    opacity: msgs.length === 0 ? 0.4 : 1,
                  }}
                >
                  {q.label}
                </button>
              ))}
            </div>
            <div
              style={{
                display: 'flex',
                gap: 6,
                alignItems: 'center',
                background: 'var(--bg)',
                borderRadius: 12,
                padding: '3px 3px 3px 12px',
              }}
            >
              <InlineCameraButtons onCapture={handleCapture} disabled={usage >= DAILY_FREE_LIMIT} />
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    if (input.trim()) send(input.trim())
                  }
                }}
                placeholder="질문 입력..."
                disabled={busy}
                style={{
                  flex: 1,
                  border: 'none',
                  outline: 'none',
                  background: 'transparent',
                  fontSize: 14,
                  color: 'var(--text)',
                }}
              />
              <button
                onClick={() => {
                  if (input.trim()) send(input.trim())
                }}
                disabled={busy || !input.trim()}
                aria-label="메시지 보내기"
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  border: 'none',
                  cursor: 'pointer',
                  flexShrink: 0,
                  background: input.trim() ? 'var(--primary-gradient)' : '#e5e7eb',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <svg width={15} height={15} viewBox="0 0 24 24" fill="white">
                  <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                </svg>
              </button>
            </div>
            <div style={{ height: 'env(safe-area-inset-bottom, 0px)' }} />
          </div>
        </div>
      )}

      {/* 배지 팝업 */}
      {newBadge && <BadgePopup badge={newBadge} onClose={() => setNewBadge(null)} />}
      <AlertDialog open={!!alertMsg} message={alertMsg} onClose={() => setAlertMsg('')} />

      <BottomNav />

      <style>{`
        .blk{padding:10px 14px;border-radius:12px;margin:8px 0;font-size:13px;line-height:1.7}
        .bl{font-size:10px;font-weight:700;margin-bottom:4px;opacity:.7}
        .sb{background:var(--primary-light);border-left:3px solid var(--primary)}
        .fb{background:var(--blue-bg);border-left:3px solid var(--blue)}
        .tb{background:var(--orange-bg);border-left:3px solid var(--orange)}
        .hl{background:#fef08a;padding:1px 4px;border-radius:4px;font-weight:600}
        .katex{font-size:1em!important}
        .katex-display{margin:.4em 0!important;overflow-x:auto}
      `}</style>
    </div>
  )
}
