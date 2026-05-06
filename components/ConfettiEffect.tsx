'use client'
import { useEffect, useState } from 'react'

interface ConfettiProps {
  active: boolean
  duration?: number
}

export default function ConfettiEffect({ active, duration = 2000 }: ConfettiProps) {
  const [particles, setParticles] = useState<Array<{
    id: number
    x: number
    color: string
    delay: number
    size: number
    rotation: number
  }>>([])

  useEffect(() => {
    if (!active) {
      setParticles([])
      return
    }

    const colors = ['#6366F1', '#8B5CF6', '#10B981', '#F59E0B', '#EF4444', '#3B82F6', '#EC4899']
    const newParticles = Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      color: colors[Math.floor(Math.random() * colors.length)],
      delay: Math.random() * 500,
      size: Math.random() * 6 + 4,
      rotation: Math.random() * 360,
    }))
    setParticles(newParticles)

    const timer = setTimeout(() => setParticles([]), duration)
    return () => clearTimeout(timer)
  }, [active, duration])

  if (particles.length === 0) return null

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 9998,
        overflow: 'hidden',
      }}
    >
      {particles.map((p) => (
        <div
          key={p.id}
          style={{
            position: 'absolute',
            left: `${p.x}%`,
            top: '50%',
            width: p.size,
            height: p.size,
            background: p.color,
            borderRadius: p.id % 3 === 0 ? '50%' : p.id % 3 === 1 ? '2px' : '0',
            transform: `rotate(${p.rotation}deg)`,
            animation: `confetti-fall ${1 + Math.random() * 0.5}s ease-out ${p.delay}ms forwards`,
          }}
        />
      ))}
      <style>{`
        @keyframes confetti-fall {
          0% {
            opacity: 1;
            transform: translateY(0) rotate(0deg) scale(1);
          }
          100% {
            opacity: 0;
            transform: translateY(-200px) rotate(${360 + Math.random() * 360}deg) scale(0.5);
          }
        }
      `}</style>
    </div>
  )
}
