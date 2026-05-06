const fs = require('fs');
const constPath = 'C:/Users/psh08/.openclaw/workspace/apps/math-tutor/lib/constants.ts';
let code = fs.readFileSync(constPath, 'utf-8');

// Replace GRADES
const oldGrades = `export const GRADES = [
  { id: 'elem-low', label: '초등 저학년', emoji: '🎒', desc: '1~3학년', group: '초등' },
  { id: 'elem-high', label: '초등 고학년', emoji: '📚', desc: '4~6학년', group: '초등' },
  { id: 'mid', label: '중학생', emoji: '📘', desc: '1~3학년', group: '중등' },
  { id: 'high', label: '고등학생', emoji: '📗', desc: '1~3학년', group: '고등' },
  { id: 'sat', label: '수능/대입', emoji: '🎯', desc: '수능 대비', group: '고등' },
] as const`;

const newGrades = `export const GRADES = [
  { id: 'e1', label: '1학년', emoji: '🌱', desc: '초등 1학년', group: '초등' },
  { id: 'e2', label: '2학년', emoji: '🌿', desc: '초등 2학년', group: '초등' },
  { id: 'e3', label: '3학년', emoji: '🌳', desc: '초등 3학년', group: '초등' },
  { id: 'e4', label: '4학년', emoji: '📗', desc: '초등 4학년', group: '초등' },
  { id: 'e5', label: '5학년', emoji: '📘', desc: '초등 5학년', group: '초등' },
  { id: 'e6', label: '6학년', emoji: '📚', desc: '초등 6학년', group: '초등' },
  { id: 'mid', label: '중학생', emoji: '🎒', desc: '1~3학년', group: '중등' },
  { id: 'high', label: '고등학생', emoji: '🎓', desc: '1~3학년', group: '고등' },
  { id: 'sat', label: '수능/대입', emoji: '🎯', desc: '수능 대비', group: '고등' },
] as const`;

code = code.replace(oldGrades, newGrades);

// Replace TOPICS with grade-specific curriculum
const oldTopicsStart = "// ── 학년별 단원 ──";
const oldTopicsEnd = "// ── 배지 정의 ──";
const topicsStartIdx = code.indexOf(oldTopicsStart);
const topicsEndIdx = code.indexOf(oldTopicsEnd);

const newTopics = `// ── 학년별 단원 (한국 교과과정 기반) ──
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

`;

code = code.slice(0, topicsStartIdx) + newTopics + code.slice(topicsEndIdx);
fs.writeFileSync(constPath, code, 'utf-8');
console.log('constants.ts updated with per-grade curriculum!');
