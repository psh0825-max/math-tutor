// ── 한국 교육과정 문제은행 (확장판) ──
// 초등/중등/고등 단원별 문제 (각 단원 최소 5문제, 난이도 상중하)

export interface BankProblem {
  id: string
  category: string // 대분류: elementary, middle, high
  subcategory: string // 소분류: 수와연산, 도형, etc
  gradeRange: string // e1-e2, e3-e4, e5-e6, mid, high
  topic: string
  topicLabel: string
  difficulty: 'easy' | 'medium' | 'hard'
  type: 'multiple-choice' | 'short-answer' | 'fill-blank'
  question: string
  options?: string[]
  answer: string | number
  explanation: string
  hint?: string
}

// ── 초등: 수와 연산 ──
const elemNumberOps: BankProblem[] = [
  {
    id: 'e-no-001', category: 'elementary', subcategory: '수와연산', gradeRange: 'e1-e2', topic: 'addition-1', topicLabel: '덧셈과 뺄셈',
    difficulty: 'easy', type: 'short-answer',
    question: '사과가 3개 있고, 엄마가 5개를 더 사 왔어요. 사과는 모두 몇 개일까요?',
    answer: '8', explanation: '3 + 5 = 8개예요. 처음 있던 3개에 새로 온 5개를 합하면 돼요! 🍎',
    hint: '처음 있던 수에 새로 온 수를 더해봐!'
  },
  {
    id: 'e-no-002', category: 'elementary', subcategory: '수와연산', gradeRange: 'e1-e2', topic: 'addition-1', topicLabel: '덧셈과 뺄셈',
    difficulty: 'medium', type: 'short-answer',
    question: '연필이 14자루 있었는데, 친구에게 6자루를 주었어요. 남은 연필은 몇 자루일까요?',
    answer: '8', explanation: '14 - 6 = 8자루예요. 14에서 6을 빼면 돼요!',
    hint: '있던 것에서 준 만큼 빼면 돼!'
  },
  {
    id: 'e-no-003', category: 'elementary', subcategory: '수와연산', gradeRange: 'e1-e2', topic: 'addition-2', topicLabel: '두 자리 덧셈뺄셈',
    difficulty: 'hard', type: 'short-answer',
    question: '28 + 35는 얼마일까요?',
    answer: '63', explanation: '일의 자리: 8 + 5 = 13, 3을 쓰고 1을 올림.\n십의 자리: 2 + 3 + 1(올림) = 6.\n답: 63',
    hint: '일의 자리부터 계산하고, 10 넘으면 올림해!'
  },
  {
    id: 'e-no-004', category: 'elementary', subcategory: '수와연산', gradeRange: 'e3-e4', topic: 'multiply-3', topicLabel: '곱셈',
    difficulty: 'easy', type: 'short-answer',
    question: '한 봉지에 사탕이 7개씩 들어있어요. 4봉지면 사탕은 모두 몇 개일까요?',
    answer: '28', explanation: '7 × 4 = 28개예요. 7씩 4번 더하면 돼요!',
    hint: '한 봉지에 든 개수 × 봉지 수!'
  },
  {
    id: 'e-no-005', category: 'elementary', subcategory: '수와연산', gradeRange: 'e3-e4', topic: 'division', topicLabel: '나눗셈',
    difficulty: 'medium', type: 'short-answer',
    question: '쿠키 36개를 9명에게 똑같이 나눠주면 한 명당 몇 개를 받을까요?',
    answer: '4', explanation: '36 ÷ 9 = 4개예요. 36을 9로 나누면 돼요!',
    hint: '전체 개수 ÷ 사람 수!'
  },
  {
    id: 'e-no-006', category: 'elementary', subcategory: '수와연산', gradeRange: 'e5-e6', topic: 'fraction-calc', topicLabel: '분수의 덧셈과 뺄셈',
    difficulty: 'medium', type: 'short-answer',
    question: '$\\frac{2}{3} + \\frac{1}{4}$의 값을 구하세요.',
    answer: '11/12', explanation: '통분: $\\frac{2}{3} = \\frac{8}{12}$, $\\frac{1}{4} = \\frac{3}{12}$\n$\\frac{8}{12} + \\frac{3}{12} = \\frac{11}{12}$',
    hint: '분모를 같게 만들어(통분)부터 해!'
  },
  {
    id: 'e-no-007', category: 'elementary', subcategory: '수와연산', gradeRange: 'e5-e6', topic: 'fraction-div', topicLabel: '분수의 나눗셈',
    difficulty: 'hard', type: 'short-answer',
    question: '$\\frac{3}{4} \\div \\frac{2}{5}$의 값을 구하세요.',
    answer: '15/8', explanation: '분수의 나눗셈은 뒤집어서 곱하기!\n$\\frac{3}{4} \\times \\frac{5}{2} = \\frac{15}{8}$',
    hint: '나누기는 뒤집어서 곱하기!'
  },
]

// ── 초등: 도형 ──
const elemShapes: BankProblem[] = [
  {
    id: 'e-sh-001', category: 'elementary', subcategory: '도형', gradeRange: 'e3-e4', topic: 'plane-shapes', topicLabel: '평면도형',
    difficulty: 'easy', type: 'multiple-choice',
    question: '네 변의 길이가 모두 같고, 네 각이 모두 직각인 도형은?',
    options: ['직사각형', '정사각형', '마름모', '평행사변형'], answer: 1,
    explanation: '네 변이 모두 같고 네 각이 모두 직각인 도형은 정사각형이에요! ■'
  },
  {
    id: 'e-sh-002', category: 'elementary', subcategory: '도형', gradeRange: 'e3-e4', topic: 'angle', topicLabel: '각도',
    difficulty: 'medium', type: 'short-answer',
    question: '삼각형의 세 각의 합은 몇 도일까요?',
    answer: '180', explanation: '삼각형의 세 각의 합은 항상 180°예요! 이건 정말 중요한 성질이야 📐',
    hint: '모든 삼각형에 공통인 성질이야!'
  },
  {
    id: 'e-sh-003', category: 'elementary', subcategory: '도형', gradeRange: 'e5-e6', topic: 'perimeter-area', topicLabel: '둘레와 넓이',
    difficulty: 'medium', type: 'short-answer',
    question: '가로 8cm, 세로 5cm인 직사각형의 넓이는 몇 cm²일까요?',
    answer: '40', explanation: '직사각형 넓이 = 가로 × 세로 = 8 × 5 = 40cm²',
    hint: '가로 × 세로!'
  },
  {
    id: 'e-sh-004', category: 'elementary', subcategory: '도형', gradeRange: 'e5-e6', topic: 'perimeter-area', topicLabel: '둘레와 넓이',
    difficulty: 'hard', type: 'short-answer',
    question: '밑변이 12cm이고 높이가 7cm인 삼각형의 넓이는 몇 cm²일까요?',
    answer: '42', explanation: '삼각형 넓이 = 밑변 × 높이 ÷ 2 = 12 × 7 ÷ 2 = 42cm²',
    hint: '삼각형 넓이 = 밑변 × 높이 ÷ 2'
  },
  {
    id: 'e-sh-005', category: 'elementary', subcategory: '도형', gradeRange: 'e5-e6', topic: 'volume', topicLabel: '부피',
    difficulty: 'hard', type: 'short-answer',
    question: '가로 4cm, 세로 3cm, 높이 5cm인 직육면체의 부피는 몇 cm³일까요?',
    answer: '60', explanation: '직육면체 부피 = 가로 × 세로 × 높이 = 4 × 3 × 5 = 60cm³',
    hint: '가로 × 세로 × 높이!'
  },
]

// ── 초등: 측정 ──
const elemMeasure: BankProblem[] = [
  {
    id: 'e-ms-001', category: 'elementary', subcategory: '측정', gradeRange: 'e1-e2', topic: 'length', topicLabel: '길이 재기',
    difficulty: 'easy', type: 'short-answer',
    question: '1m는 몇 cm일까요?',
    answer: '100', explanation: '1m = 100cm예요! 미터(m)가 센티미터(cm)보다 큰 단위야 📏'
  },
  {
    id: 'e-ms-002', category: 'elementary', subcategory: '측정', gradeRange: 'e3-e4', topic: 'length-time', topicLabel: '길이와 시간',
    difficulty: 'medium', type: 'short-answer',
    question: '3시간 20분은 몇 분일까요?',
    answer: '200', explanation: '3시간 = 180분, 180 + 20 = 200분',
    hint: '1시간 = 60분이야!'
  },
  {
    id: 'e-ms-003', category: 'elementary', subcategory: '측정', gradeRange: 'e3-e4', topic: 'length-time', topicLabel: '길이와 시간',
    difficulty: 'hard', type: 'short-answer',
    question: '2km 300m는 몇 m일까요?',
    answer: '2300', explanation: '2km = 2000m, 2000 + 300 = 2300m',
    hint: '1km = 1000m'
  },
  {
    id: 'e-ms-004', category: 'elementary', subcategory: '측정', gradeRange: 'e3-e4', topic: 'length-time', topicLabel: '길이와 시간',
    difficulty: 'easy', type: 'multiple-choice',
    question: '다음 중 가장 긴 길이는?',
    options: ['50cm', '1m', '500mm', '80cm'], answer: 1,
    explanation: '50cm = 500mm, 1m = 100cm = 1000mm, 80cm = 800mm. 1m가 가장 길어요!'
  },
  {
    id: 'e-ms-005', category: 'elementary', subcategory: '측정', gradeRange: 'e5-e6', topic: 'volume', topicLabel: '부피와 무게',
    difficulty: 'medium', type: 'short-answer',
    question: '2L 500mL는 몇 mL일까요?',
    answer: '2500', explanation: '2L = 2000mL, 2000 + 500 = 2500mL',
    hint: '1L = 1000mL'
  },
]

// ── 초등: 규칙성 ──
const elemPattern: BankProblem[] = [
  {
    id: 'e-pt-001', category: 'elementary', subcategory: '규칙성', gradeRange: 'e3-e4', topic: 'pattern', topicLabel: '규칙 찾기',
    difficulty: 'easy', type: 'short-answer',
    question: '2, 5, 8, 11, □ — 빈칸에 들어갈 수는?',
    answer: '14', explanation: '3씩 증가하는 규칙! 11 + 3 = 14',
    hint: '연속된 수의 차이를 확인해봐!'
  },
  {
    id: 'e-pt-002', category: 'elementary', subcategory: '규칙성', gradeRange: 'e3-e4', topic: 'pattern', topicLabel: '규칙 찾기',
    difficulty: 'medium', type: 'short-answer',
    question: '1, 1, 2, 3, 5, 8, □ — 빈칸에 들어갈 수는?',
    answer: '13', explanation: '앞의 두 수를 더하면 다음 수가 돼요! 5 + 8 = 13 (피보나치 수열)',
    hint: '앞의 두 수를 더해봐!'
  },
  {
    id: 'e-pt-003', category: 'elementary', subcategory: '규칙성', gradeRange: 'e5-e6', topic: 'rule-match', topicLabel: '규칙과 대응',
    difficulty: 'medium', type: 'short-answer',
    question: '삼각형의 수가 1, 2, 3, 4, 5일 때 성냥개비의 수가 3, 5, 7, 9, 11이에요. 삼각형 10개를 만들려면 성냥개비가 몇 개 필요할까요?',
    answer: '21', explanation: '규칙: 성냥개비 수 = 삼각형 수 × 2 + 1. 10 × 2 + 1 = 21개',
    hint: '삼각형 수와 성냥개비 수의 관계를 찾아봐!'
  },
  {
    id: 'e-pt-004', category: 'elementary', subcategory: '규칙성', gradeRange: 'e3-e4', topic: 'pattern', topicLabel: '규칙 찾기',
    difficulty: 'easy', type: 'fill-blank',
    question: '10, 20, 30, ___, 50 — 빈칸에 들어갈 수는?',
    answer: '40', explanation: '10씩 증가하는 규칙이에요! 30 + 10 = 40'
  },
  {
    id: 'e-pt-005', category: 'elementary', subcategory: '규칙성', gradeRange: 'e5-e6', topic: 'rule-match', topicLabel: '규칙과 대응',
    difficulty: 'hard', type: 'short-answer',
    question: '정사각형 모양으로 바둑돌을 놓습니다. 한 변에 $n$개씩 놓으면 전체 바둑돌은 $n^2$개입니다. 한 변에 12개씩 놓으면 바둑돌은 모두 몇 개일까요?',
    answer: '144', explanation: '$12^2 = 12 \\times 12 = 144$개',
    hint: '$n^2$에 12를 넣어봐!'
  },
]

// ── 초등: 자료와 가능성 ──
const elemData: BankProblem[] = [
  {
    id: 'e-da-001', category: 'elementary', subcategory: '자료와가능성', gradeRange: 'e3-e4', topic: 'bar-graph', topicLabel: '막대그래프',
    difficulty: 'easy', type: 'short-answer',
    question: '반 학생들이 좋아하는 과일을 조사했어요. 사과 8명, 바나나 5명, 포도 7명, 딸기 10명이에요. 가장 인기 있는 과일은 무엇일까요?',
    answer: '딸기', explanation: '딸기가 10명으로 가장 많아요! 🍓'
  },
  {
    id: 'e-da-002', category: 'elementary', subcategory: '자료와가능성', gradeRange: 'e3-e4', topic: 'bar-graph', topicLabel: '막대그래프',
    difficulty: 'medium', type: 'short-answer',
    question: '위 문제에서 전체 학생 수는 몇 명일까요?',
    answer: '30', explanation: '8 + 5 + 7 + 10 = 30명',
    hint: '모든 인원수를 더해봐!'
  },
  {
    id: 'e-da-003', category: 'elementary', subcategory: '자료와가능성', gradeRange: 'e5-e6', topic: 'graphs', topicLabel: '여러 가지 그래프',
    difficulty: 'hard', type: 'short-answer',
    question: '학생 40명의 운동 선호도를 조사했더니 축구 40%, 야구 25%, 농구 20%, 기타 15%였어요. 축구를 좋아하는 학생은 몇 명일까요?',
    answer: '16', explanation: '40명 × 40% = 40 × 0.4 = 16명',
    hint: '전체 학생 수에 비율을 곱해!'
  },
  {
    id: 'e-da-004', category: 'elementary', subcategory: '자료와가능성', gradeRange: 'e5-e6', topic: 'graphs', topicLabel: '여러 가지 그래프',
    difficulty: 'easy', type: 'multiple-choice',
    question: '주사위를 한 번 던질 때 3 이상의 눈이 나올 경우는 몇 가지?',
    options: ['2가지', '3가지', '4가지', '5가지'], answer: 2,
    explanation: '3, 4, 5, 6 → 4가지예요!'
  },
  {
    id: 'e-da-005', category: 'elementary', subcategory: '자료와가능성', gradeRange: 'e5-e6', topic: 'ratio', topicLabel: '비와 비율',
    difficulty: 'medium', type: 'short-answer',
    question: '빨간 구슬 6개, 파란 구슬 4개가 있어요. 빨간 구슬과 파란 구슬의 비를 가장 간단한 자연수의 비로 나타내세요.',
    answer: '3:2', explanation: '6:4 → 양쪽을 2로 나누면 3:2',
    hint: '최대공약수로 나눠봐!'
  },
]

// ── 중등: 수와 식 ──
const midNumberExpr: BankProblem[] = [
  {
    id: 'm-ne-001', category: 'middle', subcategory: '수와식', gradeRange: 'mid', topic: 'number-expr', topicLabel: '수와 식',
    difficulty: 'easy', type: 'short-answer',
    question: '$(-3) + (+7)$의 값을 구하세요.',
    answer: '4', explanation: '$(-3) + (+7) = 7 - 3 = 4$'
  },
  {
    id: 'm-ne-002', category: 'middle', subcategory: '수와식', gradeRange: 'mid', topic: 'number-expr', topicLabel: '수와 식',
    difficulty: 'medium', type: 'short-answer',
    question: '$|-5| + |3| - |-2|$의 값을 구하세요.',
    answer: '6', explanation: '$|-5| = 5$, $|3| = 3$, $|-2| = 2$\n$5 + 3 - 2 = 6$',
    hint: '절댓값은 양수로 바꿔!'
  },
  {
    id: 'm-ne-003', category: 'middle', subcategory: '수와식', gradeRange: 'mid', topic: 'number-expr', topicLabel: '수와 식',
    difficulty: 'medium', type: 'short-answer',
    question: '60을 소인수분해하세요.',
    answer: '2^2 × 3 × 5', explanation: '$60 = 2 \\times 30 = 2 \\times 2 \\times 15 = 2^2 \\times 3 \\times 5$',
    hint: '가장 작은 소수부터 나눠봐!'
  },
  {
    id: 'm-ne-004', category: 'middle', subcategory: '수와식', gradeRange: 'mid', topic: 'number-expr', topicLabel: '수와 식',
    difficulty: 'hard', type: 'short-answer',
    question: '$2^3 \\times 3^2$의 약수의 개수를 구하세요.',
    answer: '12', explanation: '약수의 개수 = $(3+1) \\times (2+1) = 4 \\times 3 = 12$개\n(지수+1을 곱하면 돼!)'
  },
  {
    id: 'm-ne-005', category: 'middle', subcategory: '수와식', gradeRange: 'mid', topic: 'number-expr', topicLabel: '수와 식',
    difficulty: 'hard', type: 'short-answer',
    question: '$\\frac{(-2)^3 \\times 3}{-4}$의 값을 구하세요.',
    answer: '6', explanation: '$(-2)^3 = -8$\n$\\frac{-8 \\times 3}{-4} = \\frac{-24}{-4} = 6$'
  },
]

// ── 중등: 방정식 ──
const midEquation: BankProblem[] = [
  {
    id: 'm-eq-001', category: 'middle', subcategory: '방정식', gradeRange: 'mid', topic: 'equation', topicLabel: '방정식',
    difficulty: 'easy', type: 'short-answer',
    question: '$2x + 3 = 11$을 풀어 $x$의 값을 구하세요.',
    answer: '4', explanation: '$2x + 3 = 11$\n$2x = 8$\n$x = 4$'
  },
  {
    id: 'm-eq-002', category: 'middle', subcategory: '방정식', gradeRange: 'mid', topic: 'equation', topicLabel: '방정식',
    difficulty: 'medium', type: 'short-answer',
    question: '$3(x - 2) = 2x + 1$을 풀어 $x$의 값을 구하세요.',
    answer: '7', explanation: '$3x - 6 = 2x + 1$\n$3x - 2x = 1 + 6$\n$x = 7$'
  },
  {
    id: 'm-eq-003', category: 'middle', subcategory: '방정식', gradeRange: 'mid', topic: 'equation', topicLabel: '방정식',
    difficulty: 'medium', type: 'short-answer',
    question: '연립방정식 $x + y = 5$, $2x - y = 1$을 풀어 $x$의 값을 구하세요.',
    answer: '2', explanation: '두 식을 더하면: $3x = 6$, $x = 2$\n$y = 5 - 2 = 3$',
    hint: '두 식을 더해서 y를 없애봐!'
  },
  {
    id: 'm-eq-004', category: 'middle', subcategory: '방정식', gradeRange: 'mid', topic: 'equation', topicLabel: '방정식',
    difficulty: 'hard', type: 'short-answer',
    question: '$x^2 - 5x + 6 = 0$의 두 근의 합을 구하세요.',
    answer: '5', explanation: '$(x-2)(x-3) = 0$\n$x = 2$ 또는 $x = 3$\n두 근의 합 = $2 + 3 = 5$',
    hint: '인수분해를 시도해봐!'
  },
  {
    id: 'm-eq-005', category: 'middle', subcategory: '방정식', gradeRange: 'mid', topic: 'equation', topicLabel: '방정식',
    difficulty: 'hard', type: 'short-answer',
    question: '어떤 수에 3을 더한 후 2배 하면 20이 됩니다. 어떤 수를 구하세요.',
    answer: '7', explanation: '$(x + 3) \\times 2 = 20$\n$x + 3 = 10$\n$x = 7$'
  },
]

// ── 중등: 함수 ──
const midFunction: BankProblem[] = [
  {
    id: 'm-fn-001', category: 'middle', subcategory: '함수', gradeRange: 'mid', topic: 'function', topicLabel: '함수',
    difficulty: 'easy', type: 'short-answer',
    question: '$y = 2x + 1$에서 $x = 3$일 때 $y$의 값을 구하세요.',
    answer: '7', explanation: '$y = 2(3) + 1 = 6 + 1 = 7$'
  },
  {
    id: 'm-fn-002', category: 'middle', subcategory: '함수', gradeRange: 'mid', topic: 'function', topicLabel: '함수',
    difficulty: 'medium', type: 'short-answer',
    question: '일차함수 $y = -3x + 6$의 x절편을 구하세요.',
    answer: '2', explanation: 'x절편: $y = 0$일 때\n$0 = -3x + 6$\n$3x = 6$\n$x = 2$',
    hint: 'y = 0을 대입해봐!'
  },
  {
    id: 'm-fn-003', category: 'middle', subcategory: '함수', gradeRange: 'mid', topic: 'function', topicLabel: '함수',
    difficulty: 'medium', type: 'short-answer',
    question: '두 점 $(1, 3)$과 $(3, 7)$을 지나는 직선의 기울기를 구하세요.',
    answer: '2', explanation: '기울기 = $\\frac{7-3}{3-1} = \\frac{4}{2} = 2$',
    hint: '기울기 = (y변화량) / (x변화량)'
  },
  {
    id: 'm-fn-004', category: 'middle', subcategory: '함수', gradeRange: 'mid', topic: 'function', topicLabel: '함수',
    difficulty: 'hard', type: 'short-answer',
    question: '$y = x^2 - 4x + 3$의 꼭짓점의 y좌표를 구하세요.',
    answer: '-1', explanation: '$y = (x-2)^2 - 1$\n꼭짓점: $(2, -1)$이므로 y좌표 = $-1$',
    hint: '완전제곱식으로 변환해봐!'
  },
  {
    id: 'm-fn-005', category: 'middle', subcategory: '함수', gradeRange: 'mid', topic: 'function', topicLabel: '함수',
    difficulty: 'easy', type: 'multiple-choice',
    question: '다음 중 일차함수인 것은?',
    options: ['$y = x^2$', '$y = 3x + 1$', '$y = \\frac{1}{x}$', '$xy = 6$'], answer: 1,
    explanation: '$y = 3x + 1$은 $y = ax + b$ 형태의 일차함수예요!'
  },
]

// ── 중등: 도형 ──
const midGeometry: BankProblem[] = [
  {
    id: 'm-ge-001', category: 'middle', subcategory: '도형', gradeRange: 'mid', topic: 'geometry', topicLabel: '기하',
    difficulty: 'easy', type: 'short-answer',
    question: '피타고라스 정리를 이용하여 직각삼각형의 빗변을 구하세요. 두 변의 길이가 3cm, 4cm일 때 빗변은?',
    answer: '5', explanation: '$c^2 = 3^2 + 4^2 = 9 + 16 = 25$\n$c = 5$cm',
  },
  {
    id: 'm-ge-002', category: 'middle', subcategory: '도형', gradeRange: 'mid', topic: 'geometry', topicLabel: '기하',
    difficulty: 'medium', type: 'short-answer',
    question: '반지름이 7cm인 원의 넓이를 구하세요. ($\\pi \\approx 3.14$)',
    answer: '153.86', explanation: '원의 넓이 = $\\pi r^2 = 3.14 \\times 7^2 = 3.14 \\times 49 = 153.86$cm²',
  },
  {
    id: 'm-ge-003', category: 'middle', subcategory: '도형', gradeRange: 'mid', topic: 'geometry', topicLabel: '기하',
    difficulty: 'medium', type: 'short-answer',
    question: '삼각형 ABC에서 ∠A = 50°, ∠B = 70°일 때, ∠C는 몇 도일까요?',
    answer: '60', explanation: '삼각형 내각의 합 = 180°\n∠C = 180° - 50° - 70° = 60°'
  },
  {
    id: 'm-ge-004', category: 'middle', subcategory: '도형', gradeRange: 'mid', topic: 'geometry', topicLabel: '기하',
    difficulty: 'hard', type: 'short-answer',
    question: '두 점 $A(1, 2)$와 $B(4, 6)$ 사이의 거리를 구하세요.',
    answer: '5', explanation: '거리 = $\\sqrt{(4-1)^2 + (6-2)^2} = \\sqrt{9 + 16} = \\sqrt{25} = 5$',
    hint: '두 점 사이의 거리 공식을 사용해!'
  },
  {
    id: 'm-ge-005', category: 'middle', subcategory: '도형', gradeRange: 'mid', topic: 'geometry', topicLabel: '기하',
    difficulty: 'hard', type: 'short-answer',
    question: '한 변의 길이가 6cm인 정삼각형의 넓이를 구하세요. ($\\sqrt{3} \\approx 1.73$)',
    answer: '15.57', explanation: '정삼각형 넓이 = $\\frac{\\sqrt{3}}{4} \\times 6^2 = \\frac{\\sqrt{3}}{4} \\times 36 = 9\\sqrt{3} \\approx 15.57$cm²',
  },
]

// ── 중등: 확률통계 ──
const midProbability: BankProblem[] = [
  {
    id: 'm-pr-001', category: 'middle', subcategory: '확률통계', gradeRange: 'mid', topic: 'probability', topicLabel: '확률과 통계',
    difficulty: 'easy', type: 'short-answer',
    question: '주사위를 한 번 던질 때 짝수가 나올 확률은?',
    answer: '1/2', explanation: '짝수: 2, 4, 6 → 3가지\n전체: 6가지\n확률 = 3/6 = 1/2'
  },
  {
    id: 'm-pr-002', category: 'middle', subcategory: '확률통계', gradeRange: 'mid', topic: 'probability', topicLabel: '확률과 통계',
    difficulty: 'medium', type: 'short-answer',
    question: '1부터 10까지의 자연수에서 하나를 뽑을 때, 소수일 확률은? (기약분수로)',
    answer: '2/5', explanation: '소수: 2, 3, 5, 7 → 4개\n전체: 10개\n확률 = 4/10 = 2/5'
  },
  {
    id: 'm-pr-003', category: 'middle', subcategory: '확률통계', gradeRange: 'mid', topic: 'probability', topicLabel: '확률과 통계',
    difficulty: 'medium', type: 'short-answer',
    question: '5명의 학생 A, B, C, D, E 중에서 회장과 부회장을 뽑는 경우의 수를 구하세요.',
    answer: '20', explanation: '회장 5명 중 1명, 부회장 나머지 4명 중 1명\n$5 \\times 4 = 20$가지'
  },
  {
    id: 'm-pr-004', category: 'middle', subcategory: '확률통계', gradeRange: 'mid', topic: 'probability', topicLabel: '확률과 통계',
    difficulty: 'hard', type: 'short-answer',
    question: '자료 3, 5, 7, 9, 11의 분산을 구하세요.',
    answer: '8', explanation: '평균 = (3+5+7+9+11)/5 = 7\n편차²: 16, 4, 0, 4, 16\n분산 = (16+4+0+4+16)/5 = 8'
  },
  {
    id: 'm-pr-005', category: 'middle', subcategory: '확률통계', gradeRange: 'mid', topic: 'probability', topicLabel: '확률과 통계',
    difficulty: 'easy', type: 'short-answer',
    question: '자료 4, 7, 2, 9, 3의 평균을 구하세요.',
    answer: '5', explanation: '평균 = (4+7+2+9+3)/5 = 25/5 = 5'
  },
]

// ── 고등: 수학I (지수로그, 삼각함수) ──
const highMath1: BankProblem[] = [
  {
    id: 'h-m1-001', category: 'high', subcategory: '수학I', gradeRange: 'high', topic: 'common-math1', topicLabel: '지수와 로그',
    difficulty: 'easy', type: 'short-answer',
    question: '$\\log_2 8$의 값을 구하세요.',
    answer: '3', explanation: '$2^3 = 8$이므로 $\\log_2 8 = 3$'
  },
  {
    id: 'h-m1-002', category: 'high', subcategory: '수학I', gradeRange: 'high', topic: 'common-math1', topicLabel: '지수와 로그',
    difficulty: 'medium', type: 'short-answer',
    question: '$\\log_3 27 + \\log_3 9$의 값을 구하세요.',
    answer: '5', explanation: '$\\log_3 27 = 3$, $\\log_3 9 = 2$\n$3 + 2 = 5$'
  },
  {
    id: 'h-m1-003', category: 'high', subcategory: '수학I', gradeRange: 'high', topic: 'common-math1', topicLabel: '삼각함수',
    difficulty: 'medium', type: 'short-answer',
    question: '$\\sin 30° + \\cos 60°$의 값을 구하세요.',
    answer: '1', explanation: '$\\sin 30° = \\frac{1}{2}$, $\\cos 60° = \\frac{1}{2}$\n$\\frac{1}{2} + \\frac{1}{2} = 1$'
  },
  {
    id: 'h-m1-004', category: 'high', subcategory: '수학I', gradeRange: 'high', topic: 'common-math1', topicLabel: '삼각함수',
    difficulty: 'hard', type: 'short-answer',
    question: '$\\sin^2 \\theta + \\cos^2 \\theta$의 값은?',
    answer: '1', explanation: '삼각함수의 기본 항등식: $\\sin^2 \\theta + \\cos^2 \\theta = 1$ (모든 θ에서 성립!)',
  },
  {
    id: 'h-m1-005', category: 'high', subcategory: '수학I', gradeRange: 'high', topic: 'common-math1', topicLabel: '지수와 로그',
    difficulty: 'hard', type: 'short-answer',
    question: '$2^{x} = 32$일 때, $x$의 값을 구하세요.',
    answer: '5', explanation: '$32 = 2^5$이므로 $x = 5$',
    hint: '32를 2의 거듭제곱으로 나타내봐!'
  },
]

// ── 고등: 수학II (미적분) ──
const highMath2: BankProblem[] = [
  {
    id: 'h-m2-001', category: 'high', subcategory: '수학II', gradeRange: 'high', topic: 'calculus', topicLabel: '미적분',
    difficulty: 'easy', type: 'short-answer',
    question: '$f(x) = 3x^2 + 2x - 1$일 때, $f\'(x)$를 구하세요.',
    answer: '6x + 2', explanation: '$f\'(x) = 6x + 2$ (각 항의 지수를 앞으로 내리고 지수를 1 줄여!)',
  },
  {
    id: 'h-m2-002', category: 'high', subcategory: '수학II', gradeRange: 'high', topic: 'calculus', topicLabel: '미적분',
    difficulty: 'medium', type: 'short-answer',
    question: '$\\int 2x \\, dx$를 구하세요.',
    answer: 'x^2 + C', explanation: '$\\int 2x \\, dx = x^2 + C$ (적분상수 C를 잊지 마!)',
  },
  {
    id: 'h-m2-003', category: 'high', subcategory: '수학II', gradeRange: 'high', topic: 'calculus', topicLabel: '미적분',
    difficulty: 'medium', type: 'short-answer',
    question: '$f(x) = x^3 - 3x$의 극솟값을 구하세요.',
    answer: '-2', explanation: '$f\'(x) = 3x^2 - 3 = 3(x+1)(x-1) = 0$\n$x = \\pm 1$\n$f(1) = 1 - 3 = -2$ (극소)',
    hint: '도함수를 0으로 놓고 풀어!'
  },
  {
    id: 'h-m2-004', category: 'high', subcategory: '수학II', gradeRange: 'high', topic: 'calculus', topicLabel: '미적분',
    difficulty: 'hard', type: 'short-answer',
    question: '$\\int_0^2 (3x^2 + 1) \\, dx$의 값을 구하세요.',
    answer: '10', explanation: '$\\int_0^2 (3x^2 + 1) dx = [x^3 + x]_0^2 = (8 + 2) - (0 + 0) = 10$',
  },
  {
    id: 'h-m2-005', category: 'high', subcategory: '수학II', gradeRange: 'high', topic: 'calculus', topicLabel: '미적분',
    difficulty: 'hard', type: 'short-answer',
    question: '$\\lim_{x \\to 1} \\frac{x^2 - 1}{x - 1}$의 값을 구하세요.',
    answer: '2', explanation: '$\\frac{x^2 - 1}{x - 1} = \\frac{(x+1)(x-1)}{x-1} = x + 1$\n$\\lim_{x \\to 1} (x + 1) = 2$',
    hint: '분자를 인수분해해봐!'
  },
]

// ── 고등: 확률통계 ──
const highProbStat: BankProblem[] = [
  {
    id: 'h-ps-001', category: 'high', subcategory: '확률통계', gradeRange: 'high', topic: 'probability', topicLabel: '확률과 통계',
    difficulty: 'easy', type: 'short-answer',
    question: '$_5C_2$의 값을 구하세요.',
    answer: '10', explanation: '$_5C_2 = \\frac{5!}{2!3!} = \\frac{5 \\times 4}{2 \\times 1} = 10$'
  },
  {
    id: 'h-ps-002', category: 'high', subcategory: '확률통계', gradeRange: 'high', topic: 'probability', topicLabel: '확률과 통계',
    difficulty: 'medium', type: 'short-answer',
    question: '$_5P_3$의 값을 구하세요.',
    answer: '60', explanation: '$_5P_3 = 5 \\times 4 \\times 3 = 60$'
  },
  {
    id: 'h-ps-003', category: 'high', subcategory: '확률통계', gradeRange: 'high', topic: 'probability', topicLabel: '확률과 통계',
    difficulty: 'hard', type: 'short-answer',
    question: '동전 3개를 동시에 던질 때, 앞면이 2개 나올 확률은?',
    answer: '3/8', explanation: '전체 경우: $2^3 = 8$\n앞면 2개: $_3C_2 = 3$가지\n확률 = 3/8'
  },
  {
    id: 'h-ps-004', category: 'high', subcategory: '확률통계', gradeRange: 'high', topic: 'probability', topicLabel: '확률과 통계',
    difficulty: 'medium', type: 'short-answer',
    question: '주머니에 빨간 공 3개, 파란 공 2개가 있어요. 2개를 동시에 꺼낼 때, 모두 빨간 공일 확률은?',
    answer: '3/10', explanation: '전체: $_5C_2 = 10$\n빨간 2개: $_3C_2 = 3$\n확률 = 3/10'
  },
  {
    id: 'h-ps-005', category: 'high', subcategory: '확률통계', gradeRange: 'high', topic: 'probability', topicLabel: '확률과 통계',
    difficulty: 'hard', type: 'short-answer',
    question: '확률변수 X의 기댓값 $E(X) = 3$, 분산 $V(X) = 4$일 때, $E(2X + 1)$의 값을 구하세요.',
    answer: '7', explanation: '$E(2X + 1) = 2E(X) + 1 = 2(3) + 1 = 7$'
  },
]

// ── 전체 문제은행 ──
export const FULL_PROBLEM_BANK: BankProblem[] = [
  ...elemNumberOps,
  ...elemShapes,
  ...elemMeasure,
  ...elemPattern,
  ...elemData,
  ...midNumberExpr,
  ...midEquation,
  ...midFunction,
  ...midGeometry,
  ...midProbability,
  ...highMath1,
  ...highMath2,
  ...highProbStat,
]

// ── 카테고리 정의 ──
export const CATEGORIES = {
  elementary: {
    label: '초등',
    subcategories: [
      { id: '수와연산', label: '수와 연산', emoji: '🔢' },
      { id: '도형', label: '도형', emoji: '📐' },
      { id: '측정', label: '측정', emoji: '📏' },
      { id: '규칙성', label: '규칙성', emoji: '🔄' },
      { id: '자료와가능성', label: '자료와 가능성', emoji: '📊' },
    ],
  },
  middle: {
    label: '중등',
    subcategories: [
      { id: '수와식', label: '수와 식', emoji: '🔢' },
      { id: '방정식', label: '방정식', emoji: '⚖️' },
      { id: '함수', label: '함수', emoji: '📈' },
      { id: '도형', label: '도형', emoji: '📐' },
      { id: '확률통계', label: '확률과 통계', emoji: '🎲' },
    ],
  },
  high: {
    label: '고등',
    subcategories: [
      { id: '수학I', label: '수학I (지수로그, 삼각함수)', emoji: '📘' },
      { id: '수학II', label: '수학II (미적분)', emoji: '📗' },
      { id: '확률통계', label: '확률과 통계', emoji: '🎯' },
    ],
  },
}

// ── 필터 함수 ──
export function filterProblems(opts: {
  category?: string
  subcategory?: string
  gradeRange?: string
  difficulty?: string
  topic?: string
  limit?: number
}): BankProblem[] {
  let result = [...FULL_PROBLEM_BANK]

  if (opts.category) result = result.filter(p => p.category === opts.category)
  if (opts.subcategory) result = result.filter(p => p.subcategory === opts.subcategory)
  if (opts.gradeRange) result = result.filter(p => p.gradeRange === opts.gradeRange)
  if (opts.difficulty) result = result.filter(p => p.difficulty === opts.difficulty)
  if (opts.topic) result = result.filter(p => p.topic === opts.topic)

  // 셔플
  result.sort(() => Math.random() - 0.5)

  if (opts.limit) result = result.slice(0, opts.limit)

  return result
}

// ── 오늘의 문제 ──
export function getDailyProblems(gradeRange: string, count: number = 3): BankProblem[] {
  const today = new Date().toISOString().split('T')[0]
  // 날짜 기반 시드로 일관된 문제 제공
  const seed = today.split('-').reduce((a, b) => a + parseInt(b), 0)

  let pool = FULL_PROBLEM_BANK.filter(p => {
    if (gradeRange.startsWith('e')) {
      const num = parseInt(gradeRange.slice(1))
      if (num <= 2) return p.gradeRange === 'e1-e2'
      if (num <= 4) return p.gradeRange === 'e3-e4' || p.gradeRange === 'e1-e2'
      return p.gradeRange === 'e5-e6' || p.gradeRange === 'e3-e4'
    }
    if (gradeRange === 'mid') return p.category === 'middle'
    if (gradeRange === 'high' || gradeRange === 'sat') return p.category === 'high'
    return true
  })

  // 시드 기반 셔플
  pool = pool.map((p, i) => ({ p, sort: Math.sin(seed * (i + 1)) }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ p }) => p)

  // 난이도 밸런스: easy 1, medium 1, hard 1
  const easy = pool.find(p => p.difficulty === 'easy')
  const medium = pool.find(p => p.difficulty === 'medium')
  const hard = pool.find(p => p.difficulty === 'hard')

  const result = [easy, medium, hard].filter(Boolean) as BankProblem[]
  
  // 부족하면 추가
  while (result.length < count && pool.length > result.length) {
    const next = pool.find(p => !result.includes(p))
    if (next) result.push(next)
    else break
  }

  return result.slice(0, count)
}
