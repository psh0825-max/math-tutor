const fs = require('fs');
const path = 'C:/Users/psh08/.openclaw/workspace/apps/math-tutor/app/api/practice/route.ts';
const code = fs.readFileSync(path, 'utf-8');
const lines = code.split('\n');
const clean = lines.slice(0, 339).join('\n') + '\n';
fs.writeFileSync(path, clean, 'utf-8');
console.log('Trimmed from', lines.length, 'to 339 lines');
