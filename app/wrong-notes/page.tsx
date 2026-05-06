'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import BottomNav from '@/components/BottomNav'
import WrongNoteCard from '@/components/WrongNoteCard'
import EmptyState from '@/components/EmptyState'
import { getWrongNotes, deleteWrongNote, getReviewRecommendations, WrongNote } from '@/lib/wrong-notes'
import { getGrade } from '@/lib/storage'
import { TOPICS } from '@/lib/constants'
import { NotepadIcon, FilterIcon } from '@/components/icons'
import ConfirmDialog from '@/components/ConfirmDialog'

type FilterMode = 'all' | 'review' | 'topic' | 'difficulty'

export default function WrongNotesPage() {
  const router = useRouter()
  const [notes, setNotes] = useState<WrongNote[]>([])
  const [filterMode, setFilterMode] = useState<FilterMode>('all')
  const [selectedTopic, setSelectedTopic] = useState<string>('')
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('')
  const [grade, setGrade] = useState('')
  const [reviewIds, setReviewIds] = useState<Set<string>>(new Set())
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)

  useEffect(() => {
    const g = getGrade()
    if (!g) { router.replace('/profile'); return }
    setGrade(g)
    const allNotes = getWrongNotes()
    setNotes(allNotes)
    const recommended = getReviewRecommendations(allNotes)
    setReviewIds(new Set(recommended.map((n) => n.id)))
  }, [router])

  const topics = TOPICS[grade] || []

  const filtered = (() => {
    let result = notes
    if (filterMode === 'review') {
      result = result.filter((n) => reviewIds.has(n.id))
    }
    if (selectedTopic) {
      result = result.filter((n) => n.topic === selectedTopic)
    }
    if (selectedDifficulty) {
      result = result.filter((n) => n.difficulty === selectedDifficulty)
    }
    return result
  })()

  const handleDelete = (id: string) => {
    setDeleteTarget(id)
  }

  const confirmDelete = () => {
    if (deleteTarget) {
      deleteWrongNote(deleteTarget)
      setNotes(getWrongNotes())
      setDeleteTarget(null)
    }
  }

  const handleRetry = (note: WrongNote) => {
    // Store the note to retry in sessionStorage and go to practice
    sessionStorage.setItem('mt-retry-note', JSON.stringify(note))
    router.push('/practice')
  }

  const reviewCount = notes.filter((n) => reviewIds.has(n.id)).length

  return (
    <div style={{ height: '100dvh', display: 'flex', flexDirection: 'column', paddingBottom: 60 }}>
      {/* Header */}
      <header
        style={{
          padding: '14px 16px 10px',
          background: 'var(--nav-bg)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderBottom: '1px solid var(--border)',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <NotepadIcon size={20} color="var(--primary)" filled />
            <h1 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text)' }}>오답노트</h1>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {reviewCount > 0 && (
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: 'var(--orange)',
                  background: 'var(--orange-bg)',
                  padding: '3px 10px',
                  borderRadius: 10,
                }}
              >
                복습 {reviewCount}개
              </span>
            )}
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>총 {notes.length}개</span>
          </div>
        </div>

        {/* Filter tabs */}
        {notes.length > 0 && (
          <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4 }}>
            {[
              { mode: 'all' as FilterMode, label: '전체' },
              { mode: 'review' as FilterMode, label: `복습 추천 (${reviewCount})` },
            ].map((f) => (
              <button
                key={f.mode}
                onClick={() => { setFilterMode(f.mode); setSelectedTopic(''); setSelectedDifficulty('') }}
                style={{
                  padding: '6px 14px',
                  borderRadius: 16,
                  border: filterMode === f.mode ? '2px solid var(--primary)' : '1.5px solid var(--border)',
                  background: filterMode === f.mode ? 'var(--primary-light)' : 'transparent',
                  color: filterMode === f.mode ? 'var(--primary)' : 'var(--text-sec)',
                  fontSize: 11,
                  fontWeight: 600,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  minHeight: 32,
                }}
              >
                {f.label}
              </button>
            ))}
            {/* Topic filter dropdown */}
            <select
              value={selectedTopic}
              onChange={(e) => setSelectedTopic(e.target.value)}
              style={{
                padding: '6px 12px',
                borderRadius: 16,
                border: selectedTopic ? '2px solid var(--accent)' : '1.5px solid var(--border)',
                background: selectedTopic ? 'var(--accent-light)' : 'transparent',
                color: selectedTopic ? 'var(--accent)' : 'var(--text-sec)',
                fontSize: 11,
                fontWeight: 600,
                cursor: 'pointer',
                minHeight: 32,
                outline: 'none',
              }}
            >
              <option value="">단원 전체</option>
              {topics.map((t) => (
                <option key={t.id} value={t.id}>{t.label}</option>
              ))}
            </select>
            {/* Difficulty filter */}
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              style={{
                padding: '6px 12px',
                borderRadius: 16,
                border: selectedDifficulty ? '2px solid var(--accent)' : '1.5px solid var(--border)',
                background: selectedDifficulty ? 'var(--accent-light)' : 'transparent',
                color: selectedDifficulty ? 'var(--accent)' : 'var(--text-sec)',
                fontSize: 11,
                fontWeight: 600,
                cursor: 'pointer',
                minHeight: 32,
                outline: 'none',
              }}
            >
              <option value="">난이도 전체</option>
              <option value="easy">쉬움</option>
              <option value="medium">보통</option>
              <option value="hard">어려움</option>
            </select>
          </div>
        )}
      </header>

      {/* List */}
      <div style={{ flex: 1, overflow: 'auto', padding: 14 }}>
        {filtered.length === 0 ? (
          <EmptyState
            type={notes.length === 0 ? 'wrong-notes' : 'search'}
            title={notes.length === 0 ? undefined : '조건에 맞는 오답이 없어요'}
            description={notes.length === 0 ? undefined : '다른 필터를 시도해보세요'}
            onAction={() => router.push('/practice')}
          />
        ) : (
          <div className="stagger">
            {filtered.map((note) => (
              <WrongNoteCard
                key={note.id}
                note={note}
                onRetry={handleRetry}
                onDelete={handleDelete}
                isReviewRecommended={reviewIds.has(note.id)}
              />
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        title="오답 삭제"
        message="이 오답을 삭제할까요?"
        confirmLabel="삭제"
        cancelLabel="취소"
        variant="danger"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
      <BottomNav />
    </div>
  )
}
