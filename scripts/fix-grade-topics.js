const fs = require('fs');
const path = 'C:/Users/psh08/.openclaw/workspace/apps/math-tutor/app/api/practice/route.ts';
let code = fs.readFileSync(path, 'utf-8');

// Fix topicPrompts to be grade-appropriate
// Current: shapes topic has 넓이 and 부피 for all grades
// Need: different descriptions per grade level

// Find the topicPrompts object and add grade-specific logic
const oldShapesPrompt = "shapes: '삼각형, 사각형, 원, 도형의 성질, 둘레와 넓이',";
const newShapesPrompt = "shapes: grade <= '3' ? '여러 가지 모양(세모, 네모, 동그라미), 쌓기나무, 도형 찾기, 같은 모양 찾기' : grade <= '6' ? '삼각형, 사각형, 원, 도형의 성질, 둘레와 넓이, 대칭' : '삼각형, 사각형, 원, 도형의 성질, 둘레와 넓이, 합동, 대칭, 부피',";

// Actually, topicPrompts is a static object so we can't use grade there.
// Better approach: modify the prompt template to use gradeLabel for context

// Instead, let's add a grade-appropriate topic filter
// After the prompt is built, add a note about grade restrictions

const gradeRestrictions = `
## 학년별 제한 (반드시 준수!)
- **초등 1~2학년**: 도형은 모양 찾기, 같은 모양만. 넓이/둘레/각도 사용 금지. 덧뺄셈은 받아올림 없는 두 자리 수까지.
- **초등 3학년**: 도형은 직각삼각형, 정사각형, 직사각형만. 넓이 계산 없음. 길이 단위는 cm, m만.
- **초등 4학년**: 각도, 삼각형/사각형 분류 가능. 넓이는 직사각형/정사각형만. 부피 계산 금지.
- **초등 5~6학년**: 넓이(삼각형, 평행사변형, 사다리꼴), 부피(직육면체) 가능.
- **중학생 이상**: 모든 개념 사용 가능.`;

// Insert before JSON format section
code = code.replace(
  '## JSON 형식',
  gradeRestrictions + '\n\n## JSON 형식'
);

fs.writeFileSync(path, code, 'utf-8');
console.log('Added grade restrictions to AI prompt');
