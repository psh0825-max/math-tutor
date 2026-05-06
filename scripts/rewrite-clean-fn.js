const fs = require('fs');
const path = 'C:/Users/psh08/.openclaw/workspace/apps/math-tutor/app/api/practice/route.ts';
let code = fs.readFileSync(path, 'utf-8');

// Remove broken cleanLatexUnits and rewrite
const fnStart = code.indexOf('function cleanLatexUnits');
const fnEnd = code.indexOf('\nfunction getImageUrl');

if (fnStart === -1 || fnEnd === -1) {
  console.log('Markers not found! fnStart:', fnStart, 'fnEnd:', fnEnd);
  process.exit(1);
}

const newFn = `function cleanLatexUnits(text: string): string {
  if (!text) return text
  let r = text
  // Convert raw LaTeX commands to readable text
  r = r.replace(/\\\\text\{([^}]+)\}/g, '$1')
  r = r.replace(/\\\\mathrm\{~?([^}]+)\}/g, ' $1')
  r = r.replace(/\\\\left\\(/g, '(')
  r = r.replace(/\\\\right\\)/g, ')')
  r = r.replace(/\\\\left\\[/g, '[')
  r = r.replace(/\\\\right\\]/g, ']')
  r = r.replace(/\\\\times/g, '\u00D7')
  r = r.replace(/\\\\div/g, '\u00F7')
  r = r.replace(/\\\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1/$2)')
  r = r.replace(/\\\\cdot/g, '\u00B7')
  r = r.replace(/\\\\,/g, ' ')
  r = r.replace(/\\\\;/g, ' ')
  r = r.replace(/\\\\\\\\/g, '')
  // Remove stray backslashes before known commands
  r = r.replace(/\\\\(pi|alpha|beta|gamma|theta|sqrt)/g, '$1')
  return r
}

`;

code = code.slice(0, fnStart) + newFn + code.slice(fnEnd + 1);
fs.writeFileSync(path, code, 'utf-8');

// Verify
const verify = fs.readFileSync(path, 'utf-8');
const lines = verify.split('\n');
for (let i = 17; i < 40; i++) {
  console.log((i+1) + ': ' + lines[i]);
}
console.log('\nTotal lines:', lines.length);
