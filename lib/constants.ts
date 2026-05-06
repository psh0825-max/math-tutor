// ── 학년 설정 ──
export const GRADES = [
  { id: 'e1', label: '1학년', emoji: '🌱', desc: '초등 1학년', group: '초등' },
  { id: 'e2', label: '2학년', emoji: '🌿', desc: '초등 2학년', group: '초등' },
  { id: 'e3', label: '3학년', emoji: '🌳', desc: '초등 3학년', group: '초등' },
  { id: 'e4', label: '4학년', emoji: '📗', desc: '초등 4학년', group: '초등' },
  { id: 'e5', label: '5학년', emoji: '📘', desc: '초등 5학년', group: '초등' },
  { id: 'e6', label: '6학년', emoji: '📚', desc: '초등 6학년', group: '초등' },
  { id: 'mid', label: '중학생', emoji: '🎒', desc: '1~3학년', group: '중등' },
  { id: 'high', label: '고등학생', emoji: '🎓', desc: '1~3학년', group: '고등' },
  { id: 'sat', label: '수능/대입', emoji: '🎯', desc: '수능 대비', group: '고등' },
] as const

export type GradeId = typeof GRADES[number]['id']

// ── 학년별 단원 (한국 교과과정 기반) ──
export const TOPICS: Record<string, { id: string; label: string }[]> = {
  'e1': [
    { id: 'counting', label: '9까지의 수' },
    { id: 'addition-1', label: '덧셈과 뺄셈 (한 자리)' },
    { id: 'shapes-1', label: '여러 가지 모양' },
    { id: 'compare', label: '비교하기' },
    { id: 'fifty', label: '50까지의 수' },
  ],
  'e2': [
    { id: 'three-digit', label: '세 자리 수' },
    { id: 'addition-2', label: '덧셈과 뺄셈 (두 자리)' },
    { id: 'shapes-2', label: '여러 가지 도형' },
    { id: 'length', label: '길이 재기' },
    { id: 'multiply-intro', label: '곱셈 구구' },
    { id: 'classify', label: '분류하기' },
  ],
  'e3': [
    { id: 'addition-3', label: '덧셈과 뺄셈 (세 자리)' },
    { id: 'plane-shapes', label: '평면도형' },
    { id: 'division', label: '나눗셈' },
    { id: 'multiply-3', label: '곱셈' },
    { id: 'length-time', label: '길이와 시간' },
    { id: 'fraction-intro', label: '분수와 소수' },
  ],
  'e4': [
    { id: 'big-numbers', label: '큰 수' },
    { id: 'angle', label: '각도' },
    { id: 'multiply-divide', label: '곱셈과 나눗셈' },
    { id: 'shape-move', label: '평면도형의 이동' },
    { id: 'bar-graph', label: '막대그래프' },
    { id: 'pattern', label: '규칙 찾기' },
  ],
  'e5': [
    { id: 'mixed-calc', label: '자연수의 혼합 계산' },
    { id: 'factor-multiple', label: '약수와 배수' },
    { id: 'rule-match', label: '규칙과 대응' },
    { id: 'fraction-add', label: '약분과 통분' },
    { id: 'fraction-calc', label: '분수의 덧셈과 뺄셈' },
    { id: 'perimeter-area', label: '다각형의 둘레와 넓이' },
  ],
  'e6': [
    { id: 'fraction-div', label: '분수의 나눗셈' },
    { id: 'prism-pyramid', label: '각기둥과 각뿔' },
    { id: 'decimal-div', label: '소수의 나눗셈' },
    { id: 'ratio', label: '비와 비율' },
    { id: 'graphs', label: '여러 가지 그래프' },
    { id: 'volume', label: '직육면체의 부피와 겉넓이' },
  ],
  mid: [
    { id: 'number-expr', label: '수와 식' },
    { id: 'equation', label: '방정식' },
    { id: 'function', label: '함수' },
    { id: 'geometry', label: '기하' },
    { id: 'probability', label: '확률과 통계' },
  ],
  high: [
    { id: 'polynomial', label: '다항식' },
    { id: 'equation-ineq', label: '방정식과 부등식' },
    { id: 'function', label: '함수' },
    { id: 'sequence', label: '수열' },
    { id: 'calculus', label: '미적분' },
    { id: 'vector', label: '벡터' },
  ],
  sat: [
    { id: 'calculus', label: '미적분' },
    { id: 'probability', label: '확률과 통계' },
    { id: 'geometry', label: '기하' },
    { id: 'common-math1', label: '수학Ⅰ' },
    { id: 'common-math2', label: '수학Ⅱ' },
  ],
}

// ── 배지 정의 ──
export interface BadgeDef {
  id: string
  emoji: string
  img?: string
  title: string
  description: string
  condition: string // 내부 조건 키
  threshold: number
}

export const BADGES: BadgeDef[] = [
  { id: 'first-solve', emoji: '🌟', img: '/badge-first-solve.png', title: '첫 걸음', description: '첫 번째 문제를 해결했어요!', condition: 'totalSolved', threshold: 1 },
  { id: 'streak-3', emoji: '🔥', img: '/badge-streak-3.png', title: '3일 연속', description: '3일 연속으로 학습했어요!', condition: 'streak', threshold: 3 },
  { id: 'streak-7', emoji: '🏆', img: '/badge-streak-7.png', title: '일주일 챔피언', description: '7일 연속으로 학습했어요!', condition: 'streak', threshold: 7 },
  { id: 'solve-10', emoji: '💯', img: '/badge-solve-10.png', title: '10문제 달성', description: '10개의 문제를 해결했어요!', condition: 'totalSolved', threshold: 10 },
  { id: 'solve-50', emoji: '🧠', img: '/badge-solve-50.png', title: '수학 박사', description: '50개의 문제를 해결했어요!', condition: 'totalSolved', threshold: 50 },
  { id: 'first-photo', emoji: '📸', img: '/badge-first-photo.png', title: '사진 마스터', description: '사진으로 첫 문제를 풀었어요!', condition: 'photoSolved', threshold: 1 },
  { id: 'speed-5min', emoji: '⚡', img: '/badge-speed.png', title: '번개 풀이', description: '5분 이내에 문제를 해결했어요!', condition: 'speedSolve', threshold: 1 },
  { id: 'practice-10', emoji: '🎯', img: '/badge-practice-10.png', title: '연습왕', description: '연습문제 10개를 완료했어요!', condition: 'practiceCompleted', threshold: 10 },
  { id: 'level-10', emoji: '👑', img: '/badge-level-10.png', title: '레벨 10', description: '레벨 10에 도달했어요!', condition: 'level', threshold: 10 },
  { id: 'level-20', emoji: '💎', img: '/badge-level-20.png', title: '레벨 20', description: '레벨 20에 도달했어요!', condition: 'level', threshold: 20 },
  { id: 'streak-14', emoji: '🌈', img: '/badge-streak-14.png', title: '2주 연속', description: '14일 연속으로 학습했어요!', condition: 'streak', threshold: 14 },
  { id: 'solve-100', emoji: '🏅', img: '/badge-solve-100.png', title: '100문제 돌파', description: '100개의 문제를 해결했어요!', condition: 'totalSolved', threshold: 100 },
]

// ── XP & 레벨 ──
export const XP_PER_DIFFICULTY = {
  easy: 10,
  medium: 20,
  hard: 30,
} as const

export const MAX_LEVEL = 30

// 레벨별 필요 누적 XP
export function xpForLevel(level: number): number {
  if (level <= 1) return 0
  // 레벨 2: 50, 레벨 3: 120, ... 점점 증가
  return Math.floor(50 * (level - 1) + 20 * Math.pow(level - 1, 1.5))
}

// ── 일일 무료 제한 ──
export const DAILY_FREE_LIMIT = 5

// ── 빠른 응답 버튼 ──
export const QUICK_REPLIES = [
  { label: '💡 힌트', message: '힌트 줘' },
  { label: '🤔 모르겠어', message: '모르겠어. 더 쉽게 설명해줘' },
  { label: '➡️ 다음', message: '다음 단계로 넘어가자' },
  { label: '📖 전체풀이', message: '전체 풀이를 단계별로 보여줘' },
]

// ── 네비게이션 ──
export const NAV_ITEMS = [
  { path: '/learn', label: '홈', icon: 'home' },
  { path: '/solve', label: '풀이', icon: 'camera' },
  { path: '/practice', label: '문제', icon: 'pen-tool' },
  { path: '/progress', label: '진도', icon: 'bar-chart' },
  { path: '/settings', label: '설정', icon: 'settings' },
] as const

// Alias: treat '/' same as '/learn' for BottomNav active state
export const HOME_PATHS = ['/', '/learn'] as const
