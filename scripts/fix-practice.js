const fs = require('fs');
const path = 'C:/Users/psh08/.openclaw/workspace/apps/math-tutor/app/api/practice/route.ts';
let code = fs.readFileSync(path, 'utf-8');

// Find BANK_TOPIC_MAP start
const lines = code.split('\n');
let startLine = -1;
let endLine = -1;
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('BANK_TOPIC_MAP') && !lines[i].includes('bankTopics')) {
    startLine = i > 0 && lines[i-1].trim().startsWith('//') ? i - 1 : i;
  }
  if (lines[i].includes('export async function POST')) {
    endLine = i;
    break;
  }
}

if (startLine === -1 || endLine === -1) {
  console.log('Could not find markers. startLine:', startLine, 'endLine:', endLine);
  process.exit(1);
}

console.log('Replacing lines', startLine, 'to', endLine);

const replacement = [
  "// 문제 은행에서 토픽 매핑 (앱 토픽 → 문제 은행 토픽들)",
  "const BANK_TOPIC_MAP: Record<string, string[]> = {",
  "  // 초등 저학년",
  "  'numbers': ['수와 연산', '수의 크기 비교', '덧셈과 뺄셈'],",
  "  'addition': ['덧셈과 뺄셈', '사칙연산', '수와 연산'],",
  "  'multiplication': ['곱셈과 나눗셈', '사칙연산'],",
  "  'shapes': ['도형', '도형과 측정'],",
  "  'measurement': ['측정', '도형과 측정'],",
  "  // 초등 고학년",
  "  'fraction': ['분수와 소수', '소수'],",
  "  'ratio': ['비와 비율'],",
  "  'geometry': ['도형', '도형과 측정'],",
  "  'pattern': ['규칙과 대응', '순서와 비교'],",
  "  'data': ['측정', '경우의 수'],",
  "  // 중등",
  "  'number-expr': ['사칙연산', '수와 연산'],",
  "  'equation': ['수와 연산', '덧셈과 뺄셈'],",
  "  'probability': ['경우의 수'],",
  "}",
  "",
  "// 학년을 문제은행 grade 값으로 매핑",
  "const GRADE_MAP: Record<string, string[]> = {",
  "  '1': ['elementary', 'elem-low'],",
  "  '2': ['elementary', 'elem-low'],",
  "  '3': ['elementary', 'elem-low'],",
  "  '4': ['elementary', 'elem-low', 'elem-high'],",
  "  '5': ['elementary', 'elem-high'],",
  "  '6': ['elementary', 'elem-high'],",
  "  '7': ['mid'], '8': ['mid'], '9': ['mid'],",
  "  '10': ['high'], '11': ['high'], '12': ['high'],",
  "}",
  "",
  "function getBankProblems(topic: string, count: number, grade?: string) {",
  "  const bankTopics = BANK_TOPIC_MAP[topic] || []",
  "  const gradeFilter = grade ? (GRADE_MAP[grade] || []) : []",
  "  ",
  "  const matching = problemBank.filter((p: any) => {",
  "    // Grade filter",
  "    if (gradeFilter.length > 0) {",
  "      const pGrade = p.grade || p.g || ''",
  "      if (!gradeFilter.includes(pGrade)) return false",
  "    }",
  "    // Topic filter (if no topic mapping, accept all from grade)",
  "    if (bankTopics.length === 0) return gradeFilter.length > 0",
  "    const pTopic = p.topic || p.tp || ''",
  "    return bankTopics.some(bt => pTopic.includes(bt))",
  "  })",
  "  // Shuffle",
  "  const shuffled = matching.sort(() => Math.random() - 0.5)",
  "  return shuffled.slice(0, count)",
  "}",
  "",
];

const newLines = [
  ...lines.slice(0, startLine),
  ...replacement,
  ...lines.slice(endLine),
];

let result = newLines.join('\n');

// Update getBankProblems calls to include grade
result = result.replace(/getBankProblems\(topic, count\)/g, 'getBankProblems(topic, count, grade)');
result = result.replace(/getBankProblems\(topic, 1\)/g, 'getBankProblems(topic, 1, grade)');

fs.writeFileSync(path, result, 'utf-8');
console.log('Fixed successfully! Lines:', newLines.length);
