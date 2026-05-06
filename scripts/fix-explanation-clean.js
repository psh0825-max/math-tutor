const fs = require('fs');
const path = 'C:/Users/psh08/.openclaw/workspace/apps/math-tutor/app/api/practice/route.ts';
let code = fs.readFileSync(path, 'utf-8');

// Replace all explanation fields that don't use cleanLatexUnits
let count = 0;
code = code.replace(
  /explanation: (p\.explanation \|\| p\.e \|\| '')/g,
  (match, group) => { count++; return `explanation: cleanLatexUnits(${group})`; }
);
code = code.replace(
  /explanation: (bp\.explanation \|\| bp\.e \|\| '')/g,
  (match, group) => { count++; return `explanation: cleanLatexUnits(${group})`; }
);

// Also clean question fields that aren't already cleaned
code = code.replace(
  /question: (bp\.question \|\| bp\.q),/g,
  (match, group) => {
    if (!match.includes('cleanLatex')) { count++; return `question: cleanLatexUnits(${group}),`; }
    return match;
  }
);

fs.writeFileSync(path, code, 'utf-8');
console.log('Applied cleanLatexUnits to', count, 'fields');
