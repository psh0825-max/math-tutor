const fs = require('fs');
const path = 'C:/Users/psh08/.openclaw/workspace/apps/math-tutor/app/api/practice/route.ts';
let code = fs.readFileSync(path, 'utf-8');

// Find and replace BANK_TOPIC_MAP block
const startMarker = "const BANK_TOPIC_MAP: Record<string, string[]> = {";
const startIdx = code.indexOf(startMarker);
if (startIdx === -1) { console.log('BANK_TOPIC_MAP not found!'); process.exit(1); }

// Find the closing brace of the map
let braceCount = 0;
let endIdx = startIdx;
for (let i = startIdx; i < code.length; i++) {
  if (code[i] === '{') braceCount++;
  if (code[i] === '}') {
    braceCount--;
    if (braceCount === 0) { endIdx = i + 1; break; }
  }
}

const newMap = `const BANK_TOPIC_MAP: Record<string, string[]> = {
  // 초등 저학년 — 개별 키워드로 매핑 (AI Hub 토픽은 세부적이므로 부분매칭)
  'numbers': ['수', '자릿값', '크기 비교', '뛰어 세기', '홀수', '짝수', '억', '조'],
  'addition': ['덧셈', '뺄셈', '받아올림', '받아내림', '사칙연산', '혼합 계산'],
  'multiplication': ['곱셈', '나눗셈', '구구단', '곱하기', '나누기', '묶음', '몫'],
  'shapes': ['도형', '삼각형', '사각형', '원', '직각', '둘레', '넓이', '정사각형', '직사각형', '마름모', '평행사변형', '사다리꼴'],
  'measurement': ['측정', '길이', '무게', '시간', '들이', '각도', '반올림', '올림', '버림'],
  // 초등 고학년
  'fraction': ['분수', '소수', '대분수', '가분수', '약분', '통분', '기약분수'],
  'ratio': ['비', '비율', '백분율', '비례', '비례식', '비례배분'],
  'geometry': ['합동', '대칭', '각도', '넓이', '부피', '전개도', '겨냥도', '직육면체', '각기둥', '각뿔', '원기둥', '원뿔'],
  'pattern': ['규칙', '대응', '배열', '순서'],
  'data': ['그래프', '표', '평균', '경우의 수', '막대', '꺾은선', '원그래프', '띠그래프'],
  // 중등
  'number-expr': ['정수', '유리수', '절댓값', '소인수분해', '거듭제곱', '약수', '배수'],
  'equation': ['방정식', '부등식', '등식', '이항', '인수분해', '다항식'],
  'probability': ['확률', '통계', '도수분포', '상관', '표준편차', '분산', '히스토그램'],
  'function': ['함수', '일차함수', '이차함수', '기울기', '좌표', '그래프'],
  'trigonometry': ['삼각비', '삼각함수', '사인', '코사인', '탄젠트', '피타고라스'],
  'calculus': ['극한', '미분', '적분', '도함수', '접선', '넓이'],
  'common-math1': ['다항식', '방정식', '부등식', '원', '직선'],
  'common-math2': ['함수', '극한', '미분', '통계'],
}`;

code = code.slice(0, startIdx) + newMap + code.slice(endIdx);
fs.writeFileSync(path, code, 'utf-8');
console.log('BANK_TOPIC_MAP updated with individual keywords!');

// Verify
const verify = fs.readFileSync(path, 'utf-8');
console.log('Total lines:', verify.split('\n').length);
