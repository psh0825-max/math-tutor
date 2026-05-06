const fs = require('fs');
const path = 'C:/Users/psh08/.openclaw/workspace/apps/math-tutor/app/api/practice/route.ts';
let code = fs.readFileSync(path, 'utf-8');

// Replace cleanLatexUnits with a more comprehensive function
const oldFn = `function cleanLatexUnits(text: string): string {
  if (!text) return text
  // $5\\text{cm}$ → 5cm, $5\\mathrm{~cm}$ → 5cm
  return text
    .replace(/\\$([\\d.]+)\\s*\\\\text\\{([^}]+)\\}\\$/g, '$1$2')
    .replace(/\\$([\\d.]+)\\s*\\\\mathrm\\{~?([^}]+)\\}\\$/g, '$1$2')
    .replace(/\\\\text\\{([^}]+)\\}/g, '$1')
    .replace(/\\\\mathrm\\{~?([^}]+)\\}/g, '$1')
}`;

const newFn = `function cleanLatexUnits(text: string): string {
  if (!text) return text
  // 1. Already has $...$ → leave KaTeX to handle
  // 2. Raw LaTeX without $ wrapping → auto-wrap in $...$
  // 3. \\text{cm} / \\mathrm{cm} outside $ → convert to plain text
  
  let result = text
  
  // If text contains raw LaTeX commands but no $ delimiters, wrap math expressions
  if (!result.includes('$') && /\\\\(times|frac|left|right|sqrt|div|text|mathrm|cdot)/.test(result)) {
    // Wrap the entire expression that contains LaTeX commands in $...$
    // Split by Korean text boundaries and wrap LaTeX parts
    result = result.replace(
      /((?:[\\d.]+\\s*)?\\\\(?:times|frac|left|right|sqrt|div|text|mathrm|cdot|,|;)[^가-힣]*?)(?=\\s*[가-힣(]|$)/g,
      (match) => '$' + match.trim() + '$'
    )
  }
  
  // Clean \\text{} and \\mathrm{} to plain text (both inside and outside $)
  result = result
    .replace(/\\\\text\\{([^}]+)\\}/g, '$1')
    .replace(/\\\\mathrm\\{~?([^}]+)\\}/g, ' $1')
    .replace(/\\\\left\\(/g, '(')
    .replace(/\\\\right\\)/g, ')')
    .replace(/\\\\left\\[/g, '[')
    .replace(/\\\\right\\]/g, ']')
    .replace(/\\\\times/g, '×')
    .replace(/\\\\div/g, '÷')
    .replace(/\\\\frac\\{([^}]+)\\}\\{([^}]+)\\}/g, '($1/$2)')
    .replace(/\\\\cdot/g, '·')
    .replace(/\\\\\\\\/g, '')
    .replace(/\\\\,/g, ' ')
    .replace(/\\\\;/g, ' ')
  
  // Clean up leftover $ pairs with only plain text inside
  result = result.replace(/\\$([^$]*?)\\$/g, (match, inner) => {
    if (/[\\\\{}^_]/.test(inner)) return match  // Still has LaTeX → keep
    return inner  // Plain text → unwrap
  })
  
  return result
}`;

code = code.replace(oldFn, newFn);
fs.writeFileSync(path, code, 'utf-8');
console.log('Done! Enhanced cleanLatexUnits with full LaTeX → plain text conversion');
