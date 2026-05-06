'use client'
import MathRenderer from './MathRenderer'
import { motion } from 'framer-motion'

interface Props {
  role: 'user' | 'ai'
  text: string
  animDelay?: number
}

export default function ChatBubble({ role, text, animDelay = 0 }: Props) {
  const isUser = role === 'user'

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, delay: animDelay, ease: [0.16, 1, 0.3, 1] }}
      style={{
        display: 'flex',
        justifyContent: isUser ? 'flex-end' : 'flex-start',
        marginBottom: 12,
      }}
    >
      {!isUser && (
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 12,
            background: 'linear-gradient(135deg, #fb923c, #f472b6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 15,
            color: 'white',
            fontWeight: 700,
            flexShrink: 0,
            marginRight: 10,
            marginTop: 2,
            boxShadow: '0 0 16px rgba(251,146,60,0.3)',
          }}
        >
          👩‍🏫
        </div>
      )}
      <div
        style={{
          maxWidth: '83%',
          padding: '12px 16px',
          fontSize: 14,
          lineHeight: 1.75,
          borderRadius: 18,
          ...(isUser
            ? {
                background: 'linear-gradient(135deg, #fb923c, #f472b6)',
                color: 'white',
                borderBottomRightRadius: 6,
                boxShadow: '0 4px 20px rgba(251,146,60,0.3)',
              }
            : {
                background: 'var(--card)',
                border: '1px solid var(--border)',
                borderBottomLeftRadius: 6,
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                boxShadow: '0 2px 12px rgba(0,0,0,0.15)',
              }),
        }}
      >
        {isUser ? (
          <span style={{ fontWeight: 500 }}>{text}</span>
        ) : (
          <MathRenderer text={text} />
        )}
      </div>
    </motion.div>
  )
}

export function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}
    >
      <div
        style={{
          width: 34,
          height: 34,
          borderRadius: 12,
          background: 'linear-gradient(135deg, #fb923c, #f472b6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 15,
          color: 'white',
          fontWeight: 700,
          boxShadow: '0 0 16px rgba(251,146,60,0.3)',
        }}
      >
        👩‍🏫
      </div>
      <div
        style={{
          background: 'var(--card)',
          border: '1px solid var(--border)',
          borderRadius: 18,
          borderBottomLeftRadius: 6,
          padding: '12px 18px',
          display: 'flex',
          gap: 6,
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          boxShadow: '0 2px 12px rgba(0,0,0,0.15)',
        }}
      >
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #fb923c, #f472b6)',
              animation: 'typing 1.2s ease-in-out infinite',
              animationDelay: `${i * 0.2}s`,
            }}
          />
        ))}
      </div>
      <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 500 }}>
        생각중...
      </span>
    </motion.div>
  )
}
