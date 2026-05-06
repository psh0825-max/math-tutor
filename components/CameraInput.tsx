'use client'
import { useRef } from 'react'

interface Props {
  onCapture: (dataUrl: string) => void
  disabled?: boolean
}

export default function CameraInput({ onCapture, disabled }: Props) {
  const camRef = useRef<HTMLInputElement>(null)
  const galRef = useRef<HTMLInputElement>(null)

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    e.target.value = ''
    const reader = new FileReader()
    reader.onload = (ev) => {
      const raw = ev.target?.result as string
      if (raw) onCapture(raw)
    }
    reader.readAsDataURL(f)
  }

  return (
    <>
      <input
        ref={camRef}
        type="file"
        accept="image/*"
        capture="environment"
        style={{ display: 'none' }}
        onChange={handleFile}
      />
      <input
        ref={galRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handleFile}
      />
      <div style={{ display: 'flex', gap: 10 }}>
        <button
          onClick={() => camRef.current?.click()}
          disabled={disabled}
          style={{
            background: 'var(--primary-gradient)',
            color: 'white',
            border: 'none',
            borderRadius: 14,
            padding: '14px 28px',
            fontSize: 15,
            fontWeight: 700,
            cursor: disabled ? 'not-allowed' : 'pointer',
            boxShadow: '0 4px 16px var(--primary-glow)',
            opacity: disabled ? 0.5 : 1,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          📷 촬영
        </button>
        <button
          onClick={() => galRef.current?.click()}
          disabled={disabled}
          style={{
            background: 'var(--card)',
            color: 'var(--text)',
            border: '1.5px solid var(--border)',
            borderRadius: 14,
            padding: '14px 28px',
            fontSize: 15,
            fontWeight: 700,
            cursor: disabled ? 'not-allowed' : 'pointer',
            opacity: disabled ? 0.5 : 1,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          🖼️ 사진첩
        </button>
      </div>
    </>
  )
}

// 인라인 카메라 버튼 (채팅 입력 옆)
export function InlineCameraButtons({ onCapture, disabled }: Props) {
  const camRef = useRef<HTMLInputElement>(null)
  const galRef = useRef<HTMLInputElement>(null)

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    e.target.value = ''
    const reader = new FileReader()
    reader.onload = (ev) => {
      const raw = ev.target?.result as string
      if (raw) onCapture(raw)
    }
    reader.readAsDataURL(f)
  }

  return (
    <>
      <input ref={camRef} type="file" accept="image/*" capture="environment" style={{ display: 'none' }} onChange={handleFile} />
      <input ref={galRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFile} />
      <button
        onClick={() => camRef.current?.click()}
        disabled={disabled}
        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 16, padding: 2, opacity: disabled ? 0.4 : 1 }}
      >
        📷
      </button>
      <button
        onClick={() => galRef.current?.click()}
        disabled={disabled}
        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 16, padding: 2, opacity: disabled ? 0.4 : 1 }}
      >
        🖼️
      </button>
    </>
  )
}
