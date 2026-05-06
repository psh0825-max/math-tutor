const fs = require('fs');
const path = 'C:/Users/psh08/.openclaw/workspace/apps/math-tutor/app/api/practice/route.ts';
let code = fs.readFileSync(path, 'utf-8');

// 1. Update GRADE_MAP
const oldGradeMap = code.match(/const GRADE_MAP[\s\S]*?\n\}/)[0];
const newGradeMap = `const GRADE_MAP: Record<string, string[]> = {
  // 초등 개별 학년
  'e1': ['elementary', 'elem-low'],
  'e2': ['elementary', 'elem-low'],
  'e3': ['elementary', 'elem-low'],
  'e4': ['elementary', 'elem-low', 'elem-high'],
  'e5': ['elementary', 'elem-high'],
  'e6': ['elementary', 'elem-high'],
  // Legacy group IDs
  'elem-low': ['elementary', 'elem-low'],
  'elem-high': ['elementary', 'elem-high'],
  'mid': ['mid'],
  'high': ['high'],
  'sat': ['high'],
}`;
code = code.replace(oldGradeMap, newGradeMap);

// 2. Add new topic mappings for per-grade topics
const oldTopicMap = code.match(/const BANK_TOPIC_MAP[\s\S]*?\n\}/)[0];
const newTopicMap = `const BANK_TOPIC_MAP: Record<string, string[]> = {
  // === 1학년 ===
  'counting': ['수', '자릿값', '크기 비교', '홀수', '짝수', '뛰어 세기'],
  'addition-1': ['덧셈', '뺄셈'],
  'shapes-1': ['모양', '세모', '네모', '동그라미'],
  'compare': ['비교', '크기', '길이', '높이'],
  'fifty': ['수', '자릿값', '50까지'],
  // === 2학년 ===
  'three-digit': ['수', '자릿값', '크기 비교', '백'],
  'addition-2': ['덧셈', '뺄셈', '받아올림', '받아내림'],
  'shapes-2': ['도형', '삼각형', '사각형', '원', '직각'],
  'length': ['길이', '측정', 'cm', 'm'],
  'multiply-intro': ['곱셈', '구구단', '곱하기'],
  'classify': ['분류', '기준'],
  // === 3학년 ===
  'addition-3': ['덧셈', '뺄셈', '받아올림', '받아내림', '세 자리'],
  'plane-shapes': ['평면도형', '직각삼각형', '직사각형', '정사각형'],
  'division': ['나눗셈', '나누기', '몫', '나머지'],
  'multiply-3': ['곱셈', '곱하기', '세 자리'],
  'length-time': ['길이', '시간', 'km', 'mm', '시', '분', '초'],
  'fraction-intro': ['분수', '소수', '분모', '분자'],
  // === 4학년 ===
  'big-numbers': ['큰 수', '억', '만', '조'],
  'angle': ['각도', '각', '도', '예각', '둔각', '직각'],
  'multiply-divide': ['곱셈', '나눗셈', '두 자리', '세 자리'],
  'shape-move': ['이동', '대칭', '밀기', '뒤집기', '돌리기'],
  'bar-graph': ['막대그래프', '그래프', '표'],
  'pattern': ['규칙', '배열', '대응'],
  // === 5학년 ===
  'mixed-calc': ['혼합 계산', '사칙연산', '덧셈', '뺄셈', '곱셈', '나눗셈'],
  'factor-multiple': ['약수', '배수', '최대공약수', '최소공배수', '소인수분해'],
  'rule-match': ['규칙', '대응', '비례'],
  'fraction-add': ['약분', '통분', '분수'],
  'fraction-calc': ['분수', '덧셈', '뺄셈', '대분수', '가분수'],
  'perimeter-area': ['둘레', '넓이', '다각형', '삼각형', '평행사변형', '사다리꼴'],
  // === 6학년 ===
  'fraction-div': ['분수', '나눗셈'],
  'prism-pyramid': ['각기둥', '각뿔', '전개도'],
  'decimal-div': ['소수', '나눗셈'],
  'ratio': ['비', '비율', '백분율', '비례', '비례식', '비례배분'],
  'graphs': ['그래프', '원그래프', '띠그래프', '꺾은선'],
  'volume': ['부피', '겉넓이', '직육면체', '정육면체'],
  // === Legacy topics (for backward compatibility) ===
  'numbers': ['수', '자릿값', '크기 비교', '뛰어 세기', '홀수', '짝수'],
  'addition': ['덧셈', '뺄셈', '받아올림', '받아내림', '사칙연산', '혼합 계산'],
  'multiplication': ['곱셈', '나눗셈', '구구단', '곱하기', '나누기', '묶음', '몫'],
  'shapes': ['도형', '삼각형', '사각형', '원', '직각', '둘레', '넓이', '정사각형', '직사각형'],
  'measurement': ['측정', '길이', '무게', '시간', '들이', '각도', '반올림', '올림', '버림'],
  'fraction': ['분수', '소수', '대분수', '가분수', '약분', '통분', '기약분수'],
  'geometry': ['합동', '대칭', '각도', '넓이', '부피', '전개도', '겨냥도', '직육면체', '각기둥', '각뿔', '원기둥', '원뿔'],
  'data': ['그래프', '표', '평균', '경우의 수', '막대', '꺾은선', '원그래프', '띠그래프'],
  // === 중등 ===
  'number-expr': ['정수', '유리수', '절댓값', '소인수분해', '거듭제곱', '약수', '배수'],
  'equation': ['방정식', '부등식', '등식', '이항', '인수분해', '다항식'],
  'probability': ['확률', '통계', '도수분포', '상관', '표준편차', '분산', '히스토그램'],
  'function': ['함수', '일차함수', '이차함수', '기울기', '좌표', '그래프'],
  'trigonometry': ['삼각비', '삼각함수', '사인', '코사인', '탄젠트', '피타고라스'],
  'calculus': ['극한', '미분', '적분', '도함수', '접선', '넓이'],
  'common-math1': ['다항식', '방정식', '부등식', '원', '직선'],
  'common-math2': ['함수', '극한', '미분', '통계'],
}`;

code = code.replace(oldTopicMap, newTopicMap);

// 3. Update gradeMap for AI prompt
const oldGradeLabel = code.match(/const gradeMap: Record<string, string>[\s\S]*?\n    \}/)[0];
const newGradeLabel = `const gradeMap: Record<string, string> = {
      'e1': '초등학교 1학년', 'e2': '초등학교 2학년', 'e3': '초등학교 3학년',
      'e4': '초등학교 4학년', 'e5': '초등학교 5학년', 'e6': '초등학교 6학년',
      'elem-low': '초등학교 1~3학년', 'elem-high': '초등학교 4~6학년',
      '7': '중학교 1학년', '8': '중학교 2학년', '9': '중학교 3학년',
      'mid': '중학교', 'high': '고등학교', 'sat': '수능/대입',
    }`;
code = code.replace(oldGradeLabel, newGradeLabel);

fs.writeFileSync(path, code, 'utf-8');
console.log('API route.ts updated!');
