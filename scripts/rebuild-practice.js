const fs = require('fs');
const path = 'C:/Users/psh08/.openclaw/workspace/apps/math-tutor/app/api/practice/route.ts';
let code = fs.readFileSync(path, 'utf-8');

// Strategy: Keep lines 1-27 (imports, image helper, genAI) as is
// Replace lines 28+ with clean Korean text

const lines = code.split('\n');

// Find where BANK_TOPIC_MAP starts
let mapStart = -1;
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('BANK_TOPIC_MAP') && lines[i].includes('Record')) {
    mapStart = i > 0 && lines[i-1].trim().startsWith('//') ? i - 1 : i;
    break;
  }
}

// Find where POST function starts
let postStart = -1;
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('export async function POST')) {
    postStart = i;
    break;
  }
}

// Get everything after POST function definition
let postBody = lines.slice(postStart).join('\n');

// Fix all garbled Korean in postBody
// Error messages
postBody = postBody.replace(/\{ error: '[^']*' \}, \{ status: 500 \}/g, "{ error: 'API 키 미설정' }, { status: 500 }");
postBody = postBody.replace(/\{ error: '[^']*' \}, \{ status: 404 \}/g, "{ error: '해당 단원의 문제가 없어요' }, { status: 404 }");

// Comments
postBody = postBody.replace(/\/\/ mode: '[^']*bank[^']*'[^\n]*/g, "// mode: 'bank' = 문제 은행만, 'ai' = AI 생성, 'hybrid' = 혼합");

console.log('mapStart:', mapStart, 'postStart:', postStart);
console.log('Keeping lines 0-' + (mapStart-1) + ', replacing ' + mapStart + '-' + (lines.length-1));

// Build clean middle section
const cleanMiddle = `// 문제 은행에서 토픽 매핑 (앱 토픽 → 문제 은행 토픽들)
const BANK_TOPIC_MAP: Record<string, string[]> = {
  // 초등 저학년
  'numbers': ['수와 연산', '수의 크기 비교', '덧셈과 뺄셈'],
  'addition': ['덧셈과 뺄셈', '사칙연산', '수와 연산'],
  'multiplication': ['곱셈과 나눗셈', '사칙연산'],
  'shapes': ['도형', '도형과 측정'],
  'measurement': ['측정', '도형과 측정'],
  // 초등 고학년
  'fraction': ['분수와 소수', '소수'],
  'ratio': ['비와 비율'],
  'geometry': ['도형', '도형과 측정'],
  'pattern': ['규칙과 대응', '순서와 비교'],
  'data': ['측정', '경우의 수'],
  // 중등
  'number-expr': ['사칙연산', '수와 연산'],
  'equation': ['수와 연산', '덧셈과 뺄셈'],
  'probability': ['경우의 수'],
}

// 학년을 문제은행 grade 값으로 매핑
const GRADE_MAP: Record<string, string[]> = {
  '1': ['elementary', 'elem-low'],
  '2': ['elementary', 'elem-low'],
  '3': ['elementary', 'elem-low'],
  '4': ['elementary', 'elem-low', 'elem-high'],
  '5': ['elementary', 'elem-high'],
  '6': ['elementary', 'elem-high'],
  '7': ['mid'], '8': ['mid'], '9': ['mid'],
  '10': ['high'], '11': ['high'], '12': ['high'],
}

function getBankProblems(topic: string, count: number, grade?: string) {
  const bankTopics = BANK_TOPIC_MAP[topic] || []
  const gradeFilter = grade ? (GRADE_MAP[grade] || []) : []
  
  const matching = problemBank.filter((p: any) => {
    if (gradeFilter.length > 0) {
      const pGrade = p.grade || p.g || ''
      if (!gradeFilter.includes(pGrade)) return false
    }
    if (bankTopics.length === 0) return gradeFilter.length > 0
    const pTopic = p.topic || p.tp || ''
    return bankTopics.some(bt => pTopic.includes(bt))
  })
  const shuffled = matching.sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count)
}

`;

// Header (unchanged)
const header = lines.slice(0, mapStart).join('\n');

// Now we need to rebuild POST body with clean Korean
// Instead of trying to fix all garbled text, let's write the full POST function fresh
const result = header + '\n' + cleanMiddle + postBody;
fs.writeFileSync(path, result, 'utf-8');
console.log('Rebuilt. Total lines:', result.split('\n').length);

// Check remaining garbled
const check = fs.readFileSync(path, 'utf-8');
const garbledLines = check.split('\n').filter((l, i) => {
  // Check for common garbled CJK
  return /[\u81FE\u8AAC\u5A9B\u5146\u8A98\u803F\u8D22\u6BD4]/.test(l) ||
         (/[\u8000-\u9FFF]/.test(l) && !/[\uAC00-\uD7AF]/.test(l) && l.trim().length > 5);
});
console.log('Remaining garbled lines:', garbledLines.length);
