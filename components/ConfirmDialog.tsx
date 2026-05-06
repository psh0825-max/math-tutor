'use client'
import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface ConfirmDialogProps {
  open: boolean
  title?: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  variant?: 'info' | 'danger'
  onConfirm: () => void
  onCancel?: () => void
}

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = '확인',
  cancelLabel = '취소',
  variant = 'info',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const confirmRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (open) {
      confirmRef.current?.focus()
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onCancel) onCancel()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, onCancel])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{
            position: 'fixed', inset: 0, zIndex: 9999,
            background: 'rgba(0,0,0,0.4)', display: 'flex',
            alignItems: 'center', justifyContent: 'center', padding: 24,
          }}
          onClick={onCancel}
          role="dialog"
          aria-modal="true"
          aria-label={title || '확인 대화상자'}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 400 }}
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'var(--card)', borderRadius: 20,
              padding: '24px 20px', maxWidth: 340, width: '100%',
              boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
              border: '1px solid var(--border)',
            }}
          >
            {title && (
              <div style={{ fontSize: 17, fontWeight: 800, color: 'var(--text)', marginBottom: 8, textAlign: 'center' }}>
                {title}
              </div>
            )}
            <div style={{
              fontSize: 14, color: 'var(--text-sec)', lineHeight: 1.6,
              textAlign: 'center', marginBottom: 20,
            }}>
              {message}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              {onCancel && (
                <button
                  onClick={onCancel}
                  aria-label={cancelLabel}
                  style={{
                    flex: 1, padding: '12px', borderRadius: 12,
                    background: 'var(--bg2)', border: '1.5px solid var(--border)',
                    color: 'var(--text)', fontSize: 14, fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {cancelLabel}
                </button>
              )}
              <button
                ref={confirmRef}
                onClick={onConfirm}
                aria-label={confirmLabel}
                style={{
                  flex: 1, padding: '12px', borderRadius: 12,
                  background: variant === 'danger'
                    ? 'linear-gradient(135deg, #EF4444, #DC2626)'
                    : 'var(--primary-gradient)',
                  border: 'none', color: 'white', fontSize: 14, fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/** Simple alert-style dialog (no cancel) */
export function AlertDialog({
  open,
  title,
  message,
  onClose,
}: {
  open: boolean
  title?: string
  message: string
  onClose: () => void
}) {
  return (
    <ConfirmDialog
      open={open}
      title={title}
      message={message}
      confirmLabel="확인"
      onConfirm={onClose}
    />
  )
}
