'use client'
import { useState } from 'react'
import MathRenderer from './MathRenderer'
import { WrongNote } from '@/lib/wrong-notes'
import { RefreshIcon, TrashIcon, CheckCircleIcon, XCircleIcon } from './icons'

interface WrongNoteCardProps {
  note: WrongNote
  onRetry?: (note: WrongNote) => void
  onDelete?: (id: string) => void
  isReviewRecommended?: boolean
}

export default function WrongNoteCard({ note, onRetry, onDelete, isReviewRecommended }: WrongNoteCardProps) {
  const [expanded, setExpanded] = useState(false)

  const diffLabel = { easy: '쉬움', medium: '보통', hard: '어려움' }
  const diffColor = { easy: 'var(--green)', medium: 'var(--orange)', hard: 'var(--red)' }

  const formatDate = (ts: number) => {
    const d = new Date(ts)
    return d.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })
  }

  const daysSince = Math.floor((Date.now() - note.createdAt) / 86400000)

  return (
    <div
      className="fade-in-up"
      style={{
        background: 'var(--card)',
        backdropFilter: 'blur(12px)',
        border: isReviewRecommended
          ? '2px solid var(--orange)'
          : '1px solid var(--border)',
        borderRadius: 18,
        padding: 16,
        marginBottom: 10,
        boxShadow: 'var(--shadow)',
        transition: 'all 0.2s',
      }}
    >
      {/* Header */}
      <div
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8, cursor: 'pointer' }}
        onClick={() => setExpanded(!expanded)}
      >
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
            <span
              style={{
                fontSize: 10,
                fontWeight: 700,
                color: diffColor[note.difficulty],
                background: `${diffColor[note.difficulty]}15`,
                padding: '2px 8px',
                borderRadius: 8,
              }}
            >
              {diffLabel[note.difficulty]}
            </span>
            <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>
              {note.topicLabel}
            </span>
            <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>
              · {formatDate(note.createdAt)}
            </span>
            {isReviewRecommended && (
              <span
                style={{
                  fontSize: 9,
                  fontWeight: 700,
                  color: 'var(--orange)',
                  background: 'var(--orange-bg)',
                  padding: '2px 6px',
                  borderRadius: 6,
                }}
              >
                복습 추천
              </span>
            )}
          </div>
          <div style={{ fontSize: 13, lineHeight: 1.7, color: 'var(--text)' }}>
            <MathRenderer text={note.question.length > 100 && !expanded ? note.question.slice(0, 100) + '...' : note.question} />
          </div>
        </div>
        <div
          style={{
            fontSize: 16,
            color: 'var(--text-muted)',
            transition: 'transform 0.2s',
            transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
            marginLeft: 8,
            flexShrink: 0,
          }}
        >
          ▾
        </div>
      </div>

      {/* Expanded content */}
      {expanded && (
        <div className="fade-in" style={{ marginTop: 8 }}>
          {/* My answer vs correct answer */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
            <div
              style={{
                flex: 1,
                padding: '10px 12px',
                borderRadius: 12,
                background: 'var(--red-bg)',
                border: '1px solid rgba(239,68,68,0.15)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 4 }}>
                <XCircleIcon size={14} color="var(--red)" />
                <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--red)' }}>내 답</span>
              </div>
              <div style={{ fontSize: 13, color: 'var(--text)' }}>
                <MathRenderer text={note.userAnswer || '(미입력)'} />
              </div>
            </div>
            <div
              style={{
                flex: 1,
                padding: '10px 12px',
                borderRadius: 12,
                background: 'var(--green-bg)',
                border: '1px solid rgba(16,185,129,0.15)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 4 }}>
                <CheckCircleIcon size={14} color="var(--green)" />
                <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--green)' }}>정답</span>
              </div>
              <div style={{ fontSize: 13, color: 'var(--text)' }}>
                <MathRenderer text={note.correctAnswer} />
              </div>
            </div>
          </div>

          {/* Explanation */}
          <div
            style={{
              padding: '12px 14px',
              borderRadius: 12,
              background: 'var(--primary-light)',
              borderLeft: '3px solid var(--primary)',
              marginBottom: 10,
              fontSize: 13,
              lineHeight: 1.7,
            }}
          >
            <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--primary)', marginBottom: 4 }}>
              해설
            </div>
            <MathRenderer text={note.explanation} />
          </div>

          {/* Review info */}
          {note.reviewDates.length > 0 && (
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8 }}>
              복습 {note.reviewDates.length}회 · 마지막:{' '}
              {note.lastReviewAt ? formatDate(note.lastReviewAt) : '-'}
              {note.retryCorrect !== null && (
                <span style={{ color: note.retryCorrect ? 'var(--green)' : 'var(--red)', fontWeight: 600 }}>
                  {' '}· {note.retryCorrect ? '✓ 정답' : '✕ 오답'}
                </span>
              )}
            </div>
          )}

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: 8 }}>
            {onRetry && (
              <button
                onClick={(e) => { e.stopPropagation(); onRetry(note) }}
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  padding: '10px',
                  borderRadius: 12,
                  background: 'var(--primary-gradient)',
                  color: 'white',
                  border: 'none',
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <RefreshIcon size={16} color="white" />
                다시 풀기
              </button>
            )}
            {onDelete && (
              <button
                onClick={(e) => { e.stopPropagation(); onDelete(note.id) }}
                aria-label="삭제"
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  background: 'var(--red-bg)',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <TrashIcon size={18} color="var(--red)" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
