'use client'
import React, { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  children: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[ErrorBoundary]', error, errorInfo)
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null })
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback

      return (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '60vh',
            padding: 24,
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: 56, marginBottom: 16 }}>😵</div>
          <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8, color: 'var(--text)' }}>
            앗, 문제가 생겼어요!
          </h2>
          <p style={{ fontSize: 14, color: 'var(--text-sec)', marginBottom: 8, lineHeight: 1.6 }}>
            예상치 못한 오류가 발생했어요.
            <br />
            다시 시도하거나 홈으로 돌아가주세요.
          </p>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 24 }}>
            문제가 계속되면 앱 데이터를 초기화해보세요. (설정 → 데이터 초기화)
          </p>
          <div style={{ display: 'flex', gap: 12 }}>
            <button
              onClick={this.handleRetry}
              style={{
                padding: '12px 24px',
                borderRadius: 12,
                border: 'none',
                background: 'var(--primary-gradient)',
                color: 'white',
                fontSize: 14,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              🔄 다시 시도
            </button>
            <a
              href="/"
              style={{
                padding: '12px 24px',
                borderRadius: 12,
                border: '1px solid var(--border-solid)',
                background: 'var(--card)',
                color: 'var(--text)',
                fontSize: 14,
                fontWeight: 600,
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              🏠 홈으로
            </a>
          </div>
          {process.env.NODE_ENV === 'development' && this.state.error && (
            <pre
              style={{
                marginTop: 24,
                padding: 16,
                borderRadius: 8,
                background: 'var(--red-bg)',
                color: 'var(--red)',
                fontSize: 11,
                textAlign: 'left',
                maxWidth: '100%',
                overflow: 'auto',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
              }}
            >
              {this.state.error.message}
              {'\n'}
              {this.state.error.stack}
            </pre>
          )}
        </div>
      )
    }

    return this.props.children
  }
}
