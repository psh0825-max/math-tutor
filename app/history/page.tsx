'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import BottomNav from '@/components/BottomNav'
import { getHistory, deleteFromHistory, ProblemRecord } from '@/lib/storage'
import { GRADES } from '@/lib/constants'
import ConfirmDialog from '@/components/ConfirmDialog'

export default function HistoryPage() {
  const router = useRouter()
  const [history, setHistory] = useState<ProblemRecord[]>([])
  const [search, setSearch] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)

  useEffect(() => {
    setHistory(getHistory())
  }, [])

  const filtered = search
    ? history.filter(
        (h) =>
          h.firstMsg.toLowerCase().includes(search.toLowerCase()) ||
          h.messages.some((m) => m.text.toLowerCase().includes(search.toLowerCase()))
      )
    : history

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setDeleteTarget(id)
  }

  const confirmDelete = () => {
    if (deleteTarget) {
      deleteFromHistory(deleteTarget)
      setHistory(getHistory())
      setDeleteTarget(null)
    }
  }

  const formatDate = (ts: number) => {
    const d = new Date(ts)
    const now = new Date()
    const diff = now.getTime() - d.getTime()
    if (diff < 60000) return '방금 전'
    if (diff < 3600000) return `${Math.floor(diff / 60000)}분 전`
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}시간 전`
    return d.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })
  }

  return (
    <div style={{ height: '100dvh', display: 'flex', flexDirection: 'column', paddingBottom: 60 }}>
      {/* 헤더 */}
      <header
        style={{
          padding: '14px 16px 10px',
          background: 'var(--card)',
          borderBottom: '1px solid var(--border)',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <h1 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text)' }}>📚 풀이 기록</h1>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{history.length}개</span>
        </div>
        {history.length > 0 && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              background: 'var(--bg)',
              borderRadius: 10,
              padding: '6px 12px',
            }}
          >
            <span style={{ fontSize: 14 }}>🔍</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="기록 검색..."
              style={{
                flex: 1,
                border: 'none',
                outline: 'none',
                background: 'transparent',
                fontSize: 13,
                color: 'var(--text)',
              }}
            />
          </div>
        )}
      </header>

      {/* 목록 */}
      <div style={{ flex: 1, overflow: 'auto', padding: 14 }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📭</div>
            <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>
              {search ? '검색 결과가 없어요' : '아직 기록이 없어요'}
            </div>
            <div style={{ fontSize: 12 }}>
              {search ? '다른 키워드로 검색해보세요' : '학습 탭에서 문제를 풀어보세요!'}
            </div>
            {!search && (
              <button
                onClick={() => router.push('/learn')}
                style={{
                  marginTop: 16,
                  background: 'var(--primary-gradient)',
                  color: 'white',
                  border: 'none',
                  borderRadius: 12,
                  padding: '10px 24px',
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                문제 풀러 가기 →
              </button>
            )}
          </div>
        ) : (
          filtered.map((h, i) => {
            const gradeInfo = GRADES.find((g) => g.id === h.grade)
            return (
              <div
                key={h.id}
                className="fade-in-up"
                role="button"
                tabIndex={0}
                aria-label={`풀이 기록: ${h.firstMsg.replace(/\*\*/g, '').replace(/\$/g, '').slice(0, 40)}`}
                onClick={() => {
                  sessionStorage.setItem('mt-replay', JSON.stringify(h))
                  router.push('/learn')
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    sessionStorage.setItem('mt-replay', JSON.stringify(h))
                    router.push('/learn')
                  }
                }}
                style={{
                  display: 'flex',
                  gap: 12,
                  marginBottom: 10,
                  background: 'var(--card)',
                  border: '1px solid var(--border)',
                  borderRadius: 14,
                  padding: '12px',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  animationDelay: `${i * 50}ms`,
                }}
              >
                <img
                  src={h.image}
                  alt=""
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 10,
                    objectFit: 'cover',
                    flexShrink: 0,
                  }}
                />
                <div style={{ flex: 1, overflow: 'hidden' }}>
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 700,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      color: 'var(--text)',
                      marginBottom: 2,
                    }}
                  >
                    {h.firstMsg.replace(/\*\*/g, '').replace(/\$/g, '').slice(0, 60)}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                      {gradeInfo?.emoji} {gradeInfo?.label}
                    </span>
                    <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>·</span>
                    <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                      {h.messages.length}개 대화
                    </span>
                    <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>·</span>
                    <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                      {formatDate(h.createdAt)}
                    </span>
                  </div>
                </div>
                <button
                  onClick={(e) => handleDelete(h.id, e)}
                  aria-label="이 기록 삭제"
                  style={{
                    alignSelf: 'center',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: 16,
                    color: 'var(--text-muted)',
                    padding: 4,
                  }}
                >
                  🗑️
                </button>
              </div>
            )
          })
        )}
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        title="기록 삭제"
        message="이 기록을 삭제할까요?"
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
