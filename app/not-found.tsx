import Link from 'next/link'

export default function NotFound() {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        padding: '20px',
        textAlign: 'center',
        fontFamily: 'Pretendard Variable, system-ui, sans-serif',
      }}
    >
      <div style={{ fontSize: '80px', marginBottom: '16px' }}>🔢</div>
      <h1
        style={{
          fontSize: '28px',
          fontWeight: 700,
          marginBottom: '12px',
          color: '#1f2937',
        }}
      >
        페이지를 찾을 수 없어요
      </h1>
      <p
        style={{
          fontSize: '16px',
          color: '#6b7280',
          marginBottom: '32px',
          lineHeight: 1.6,
        }}
      >
        요청하신 페이지가 존재하지 않거나 이동되었어요.
        <br />
        수학친구와 함께 공부하러 가볼까요?
      </p>
      <Link
        href="/"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '14px 28px',
          backgroundColor: '#10B981',
          color: 'white',
          borderRadius: '12px',
          fontSize: '16px',
          fontWeight: 600,
          textDecoration: 'none',
          transition: 'background-color 0.2s',
        }}
      >
        🏠 홈으로 돌아가기
      </Link>
    </div>
  )
}
