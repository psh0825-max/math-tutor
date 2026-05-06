const fs = require('fs');
const path = 'C:/Users/psh08/.openclaw/workspace/apps/math-tutor/app/api/practice/route.ts';
let code = fs.readFileSync(path, 'utf-8');
const lines = code.split('\n');

// Find the last closing brace of POST function (line 339: })
// Everything after that is garbage from the old broken function
let lastLine = -1;
for (let i = 0; i < lines.length; i++) {
  if (lines[i].trim() === '}' && i > 300) {
    // Check if previous line is catch block
    if (lines[i-2] && lines[i-2].includes('catch')) {
      lastLine = i;
      break;
    }
  }
}

console.log('Cutting at line', lastLine + 1, ':', lines[lastLine]);
console.log('Next line (garbage):', lines[lastLine + 1]);
console.log('Total before:', lines.length);

const clean = lines.slice(0, lastLine + 1).join('\n') + '\n';
fs.writeFileSync(path, clean, 'utf-8');
console.log('Total after:', clean.split('\n').length);
