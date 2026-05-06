'use client'
import { useState } from 'react'
import { GRADES, GradeId } from '@/lib/constants'
import { saveProfile } from '@/lib/storage'
import { SparklesIcon, ArrowRightIcon } from './icons'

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

interface OnboardingFlowProps {
  onComplete: () => void
}

export default function OnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const [step, setStep] = useState(0)
  const [nickname, setNickname] = useState('')
  const [avatar, setAvatar] = useState('student-m')
  const [grade, setGrade] = useState<string>('')
  const [transitioning, setTransitioning] = useState(false)

  const goNext = () => {
    setTransitioning(true)
    setTimeout(() => {
      setStep((s) => s + 1)
      setTransitioning(false)
    }, 300)
  }

  const handleComplete = () => {
    saveProfile({ nickname: nickname || '수학친구', grade, avatar })
    onComplete()
  }

  return (
    <div
      style={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        background: 'var(--bg)',
      }}
    >
      {/* Progress dots */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          gap: 8,
          padding: '20px 0 0',
        }}
      >
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              width: i === step ? 24 : 8,
              height: 8,
              borderRadius: 4,
              background: i <= step ? 'var(--primary)' : 'var(--border)',
              transition: 'all 0.3s ease',
            }}
          />
        ))}
      </div>

      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '0 24px',
          opacity: transitioning ? 0 : 1,
          transform: transitioning ? 'translateY(20px)' : 'translateY(0)',
          transition: 'all 0.3s ease',
        }}
      >
        {/* Step 1: Nickname + Avatar */}
        {step === 0 && (
          <div className="fade-in-up">
            <div style={{ textAlign: 'center', marginBottom: 32 }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>👋</div>
              <h1 style={{ fontSize: 26, fontWeight: 800, marginBottom: 8, color: 'var(--text)' }}>
                안녕! 어떻게 불러줄까?
              </h1>
              <p style={{ fontSize: 14, color: 'var(--text-sec)' }}>
                닉네임과 아바타를 선택해줘
              </p>
            </div>

            {/* Avatar selection */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 10,
                justifyContent: 'center',
                marginBottom: 24,
              }}
            >
              {AVATARS.map((a) => (
                <button
                  key={a.id}
                  onClick={() => setAvatar(a.id)}
                  aria-label={a.label}
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: '50%',
                    border: avatar === a.id
                      ? '3px solid var(--primary)'
                      : '2px solid var(--border)',
                    background: avatar === a.id
                      ? 'var(--primary-light)'
                      : 'rgba(255,255,255,0.8)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.2s',
                    transform: avatar === a.id ? 'scale(1.1)' : 'scale(1)',
                    boxShadow: avatar === a.id ? '0 4px 12px var(--primary-glow)' : 'none',
                    minHeight: 44,
                    padding: 2,
                    overflow: 'hidden',
                  }}
                >
                  <img src={a.img} alt={a.label} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                </button>
              ))}
            </div>

            {/* Nickname input */}
            <input
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="닉네임 입력 (선택)"
              maxLength={12}
              style={{
                width: '100%',
                padding: '14px 16px',
                borderRadius: 14,
                border: '2px solid var(--border)',
                background: 'var(--card)',
                fontSize: 16,
                color: 'var(--text)',
                outline: 'none',
                textAlign: 'center',
                marginBottom: 24,
                minHeight: 44,
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = 'var(--primary)'
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = 'var(--border)'
              }}
            />

            <button
              onClick={goNext}
              style={{
                width: '100%',
                background: 'var(--primary-gradient)',
                color: 'white',
                border: 'none',
                borderRadius: 16,
                padding: '16px',
                fontSize: 16,
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 6px 24px var(--primary-glow)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                minHeight: 44,
              }}
            >
              다음
              <ArrowRightIcon size={18} color="white" />
            </button>
          </div>
        )}

        {/* Step 2: Grade selection */}
        {step === 1 && (
          <div className="fade-in-up">
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <img src={AVATARS.find(a => a.id === avatar)?.img || '/avatar-student-m.png'} alt="" style={{ width: 48, height: 48, borderRadius: '50%', objectFit: 'cover', marginBottom: 16 }} />
              <h1 style={{ fontSize: 26, fontWeight: 800, marginBottom: 8, color: 'var(--text)' }}>
                {nickname || '수학친구'}, 몇 학년이야?
              </h1>
              <p style={{ fontSize: 14, color: 'var(--text-sec)' }}>
                수준에 맞게 설명해줄게
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16, maxHeight: 'calc(100vh - 320px)', overflowY: 'auto', paddingRight: 4 }}>
              {GRADES.map((g, i) => (
                <button
                  key={g.id}
                  onClick={() => setGrade(g.id)}
                  className="fade-in-up"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '12px 14px',
                    borderRadius: 14,
                    border: grade === g.id
                      ? '2px solid var(--primary)'
                      : '2px solid var(--border)',
                    background: grade === g.id
                      ? 'var(--primary-light)'
                      : 'rgba(255,255,255,0.8)',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    animationDelay: `${i * 60}ms`,
                    textAlign: 'left',
                    minHeight: 44,
                    backdropFilter: 'blur(8px)',
                  }}
                >
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 10,
                      background: grade === g.id ? 'var(--primary-gradient)' : 'var(--bg2)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 18,
                      flexShrink: 0,
                    }}
                  >
                    {g.emoji}
                  </div>
                  <div>
                    <div
                      style={{
                        fontSize: 15,
                        fontWeight: 700,
                        color: grade === g.id ? 'var(--primary)' : 'var(--text)',
                      }}
                    >
                      {g.label}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {g.desc}
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <button
              onClick={goNext}
              disabled={!grade}
              style={{
                width: '100%',
                background: grade ? 'var(--primary-gradient)' : 'var(--bg2)',
                color: grade ? 'white' : 'var(--text-muted)',
                border: 'none',
                borderRadius: 16,
                padding: '16px',
                fontSize: 16,
                fontWeight: 700,
                cursor: grade ? 'pointer' : 'not-allowed',
                boxShadow: grade ? '0 6px 24px var(--primary-glow)' : 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                minHeight: 44,
              }}
            >
              다음
              <ArrowRightIcon size={18} color={grade ? 'white' : 'var(--text-muted)'} />
            </button>
          </div>
        )}

        {/* Step 3: Ready */}
        {step === 2 && (
          <div className="fade-in-up" style={{ textAlign: 'center' }}>
            <div
              className="level-up"
              style={{
                width: 100,
                height: 100,
                borderRadius: 28,
                background: 'var(--primary-gradient)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 24,
                boxShadow: '0 12px 40px var(--primary-glow)',
                overflow: 'hidden',
              }}
            >
              <img src={AVATARS.find(a => a.id === avatar)?.img || '/avatar-student-m.png'} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <h1 style={{ fontSize: 26, fontWeight: 800, marginBottom: 8, color: 'var(--text)' }}>
              준비 완료!
            </h1>
            <p style={{ fontSize: 15, color: 'var(--text-sec)', lineHeight: 1.7, marginBottom: 32 }}>
              <strong style={{ color: 'var(--primary)' }}>{nickname || '수학친구'}</strong>의
              수학 여정이 시작돼요!
              <br />
              문제 사진을 찍으면 AI가 풀이해줄게요
            </p>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
                marginBottom: 32,
                textAlign: 'left',
              }}
            >
              {[
                { icon: '📸', text: '문제를 찍으면 AI가 바로 풀어줘요' },
                { icon: '✏️', text: '맞춤 연습문제로 실력을 키워요' },
                { icon: '🏆', text: 'XP와 배지로 성취감을 느껴보세요' },
              ].map((item, i) => (
                <div
                  key={i}
                  className="fade-in-up"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '12px 16px',
                    borderRadius: 14,
                    background: 'rgba(255,255,255,0.6)',
                    backdropFilter: 'blur(8px)',
                    border: '1px solid var(--border)',
                    animationDelay: `${200 + i * 100}ms`,
                  }}
                >
                  <span style={{ fontSize: 22 }}>{item.icon}</span>
                  <span style={{ fontSize: 14, color: 'var(--text)', fontWeight: 500 }}>
                    {item.text}
                  </span>
                </div>
              ))}
            </div>

            <button
              onClick={handleComplete}
              style={{
                width: '100%',
                background: 'var(--primary-gradient)',
                color: 'white',
                border: 'none',
                borderRadius: 16,
                padding: '16px',
                fontSize: 17,
                fontWeight: 800,
                cursor: 'pointer',
                boxShadow: '0 6px 24px var(--primary-glow)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                minHeight: 44,
              }}
            >
              <SparklesIcon size={20} color="white" />
              시작하기!
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
