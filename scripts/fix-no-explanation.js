const fs = require('fs');
const path = 'C:/Users/psh08/.openclaw/workspace/apps/math-tutor/app/api/practice/route.ts';
let code = fs.readFileSync(path, 'utf-8');

// Find the cleanLatexUnits calls on explanation and add fallback
// Replace empty explanation with a helpful message including the answer
// In the bank problem mapping, add fallback explanation

// For bank mode return
code = code.replace(
  /explanation: cleanLatexUnits\(p\.explanation \|\| p\.e \|\| ''\)/g,
  "explanation: cleanLatexUnits(p.explanation || p.e || '') || `정답은 ${p.answer || p.a}입니다. 풀이를 직접 생각해보세요! 💪`"
);

// For hybrid bank problems
code = code.replace(
  /explanation: cleanLatexUnits\(bp\.explanation \|\| bp\.e \|\| ''\)/g,
  "explanation: cleanLatexUnits(bp.explanation || bp.e || '') || `정답은 ${bp.answer || bp.a}입니다. 풀이를 직접 생각해보세요! 💪`"
);

fs.writeFileSync(path, code, 'utf-8');

// Count replacements
const verify = fs.readFileSync(path, 'utf-8');
const count = (verify.match(/풀이를 직접 생각해보세요/g) || []).length;
console.log('Applied fallback explanation to', count, 'places');
