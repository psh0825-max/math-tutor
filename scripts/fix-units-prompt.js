const fs = require('fs');
const path = 'C:/Users/psh08/.openclaw/workspace/apps/math-tutor/app/api/practice/route.ts';
let code = fs.readFileSync(path, 'utf-8');

// 1. Add rule to prompt: don't wrap units in LaTeX
const oldRule = '4. 도형 문제는 조건을 텍스트로 상세 설명 (예: "한 변의 길이가 5cm인 정삼각형")';
const newRule = `4. 도형 문제는 조건을 텍스트로 상세 설명 (예: "한 변의 길이가 5cm인 정삼각형")
5. **단위는 LaTeX로 감싸지 말 것!** 5cm (O), $5\\\\text{cm}$ (X), $5\\\\mathrm{cm}$ (X) — 단위는 항상 일반 텍스트로 작성`;

code = code.replace(oldRule, newRule);

// 2. Also fix the LaTeX instruction
const oldLatex = '3. 수학 기호는 LaTeX 형식 사용 ($...$)';
const newLatex = '3. 수학 기호만 LaTeX 형식 사용 ($...$) — 단위(cm, kg, mL 등)는 LaTeX 밖에 일반 텍스트로';

code = code.replace(oldLatex, newLatex);

// 3. Post-process: strip \text{} and \mathrm{} from bank problems too
// Add a cleanup function after bank problem mapping
const bankReturn = "explanation: p.explanation || p.e || '',";
const newBankReturn = "explanation: cleanLatexUnits(p.explanation || p.e || ''),";

// Add cleanLatexUnits function near the top
const functionInsertPoint = "function getImageUrl";
const cleanFn = `function cleanLatexUnits(text: string): string {
  if (!text) return text
  // $5\\text{cm}$ → 5cm, $5\\mathrm{~cm}$ → 5cm
  return text
    .replace(/\\$([\\d.]+)\\s*\\\\text\\{([^}]+)\\}\\$/g, '$1$2')
    .replace(/\\$([\\d.]+)\\s*\\\\mathrm\\{~?([^}]+)\\}\\$/g, '$1$2')
    .replace(/\\\\text\\{([^}]+)\\}/g, '$1')
    .replace(/\\\\mathrm\\{~?([^}]+)\\}/g, '$1')
}

`;

code = code.replace(functionInsertPoint, cleanFn + functionInsertPoint);

// Also clean the question field from bank
code = code.replace(
  "question: p.question || p.q,",
  "question: cleanLatexUnits(p.question || p.q),"
);

fs.writeFileSync(path, code, 'utf-8');
console.log('Done! Added unit cleanup + prompt fix');
