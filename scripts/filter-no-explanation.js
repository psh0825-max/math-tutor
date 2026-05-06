const fs = require('fs');
const path = 'C:/Users/psh08/.openclaw/workspace/apps/math-tutor/app/api/practice/route.ts';
let code = fs.readFileSync(path, 'utf-8');

// In getBankProblems, add filter: must have explanation
// Find the matching filter block
const oldFilter = `const matching = problemBank.filter((p: any) => {
    if (gradeFilter.length > 0) {
      const pGrade = p.grade || p.g || ''
      if (!gradeFilter.includes(pGrade)) return false
    }
    if (bankTopics.length === 0) return gradeFilter.length > 0
    const pTopic = p.topic || p.tp || ''
    return bankTopics.some(bt => pTopic.includes(bt))
  })`;

const newFilter = `const matching = problemBank.filter((p: any) => {
    // Must have explanation
    if (!(p.explanation || p.e)) return false
    if (gradeFilter.length > 0) {
      const pGrade = p.grade || p.g || ''
      if (!gradeFilter.includes(pGrade)) return false
    }
    if (bankTopics.length === 0) return gradeFilter.length > 0
    const pTopic = p.topic || p.tp || ''
    return bankTopics.some(bt => pTopic.includes(bt))
  })`;

if (code.includes(oldFilter)) {
  code = code.replace(oldFilter, newFilter);
  fs.writeFileSync(path, code, 'utf-8');
  console.log('Added explanation filter to getBankProblems');
} else {
  console.log('Could not find exact filter block, searching...');
  // Try line by line
  const lines = code.split('\n');
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes('const matching = problemBank.filter')) {
      // Insert explanation check after the opening brace
      lines.splice(i+1, 0, '    // Must have explanation');
      lines.splice(i+2, 0, '    if (!(p.explanation || p.e)) return false');
      break;
    }
  }
  code = lines.join('\n');
  fs.writeFileSync(path, code, 'utf-8');
  console.log('Added explanation filter (line insert method)');
}
