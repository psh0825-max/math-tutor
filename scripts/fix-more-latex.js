const fs = require('fs');
const path = 'C:/Users/psh08/.openclaw/workspace/apps/math-tutor/app/api/practice/route.ts';
let code = fs.readFileSync(path, 'utf-8');

// Replace current cleanLatexUnits with comprehensive version
const oldFn = `function cleanLatexUnits(text: string): string {
  if (!text) return text
  let r = text
  // Convert raw LaTeX commands to readable text
  r = r.replace(/\\\\text\\{([^}]+)\\}/g, '$1')
  r = r.replace(/\\\\mathrm\\{~?([^}]+)\\}/g, ' $1')
  r = r.replace(/\\\\left\\(/g, '(')
  r = r.replace(/\\\\right\\)/g, ')')
  r = r.replace(/\\\\left\\[/g, '[')
  r = r.replace(/\\\\right\\]/g, ']')
  r = r.replace(/\\\\times/g, '×')
  r = r.replace(/\\\\div/g, '÷')
  r = r.replace(/\\\\frac\\{([^}]+)\\}\\{([^}]+)\\}/g, '($1/$2)')
  r = r.replace(/\\\\cdot/g, '·')
  r = r.replace(/\\\\,/g, ' ')
  r = r.replace(/\\\\;/g, ' ')
  r = r.replace(/\\\\\\\\/g, '')
  // Remove stray backslashes before known commands
  r = r.replace(/\\\\(pi|alpha|beta|gamma|theta|sqrt)/g, '$1')
  return r
}`;

const newFn = `function cleanLatexUnits(text: string): string {
  if (!text) return text
  let r = text
  // Geometry symbols
  r = r.replace(/\\\\triangle\\s*/g, '\u25B3')
  r = r.replace(/\\\\angle\\s*/g, '\u2220')
  r = r.replace(/\\\\overline\{([^}]+)\}/g, '$1')
  r = r.replace(/\\\\overrightarrow\{([^}]+)\}/g, '$1')
  r = r.replace(/\\\\circ/g, '\u00B0')
  r = r.replace(/\\\\perp/g, '\u22A5')
  r = r.replace(/\\\\parallel/g, '\u2225')
  r = r.replace(/\\\\cong/g, '\u2245')
  r = r.replace(/\\\\sim/g, '\u223C')
  r = r.replace(/\\\\neq/g, '\u2260')
  r = r.replace(/\\\\leq/g, '\u2264')
  r = r.replace(/\\\\geq/g, '\u2265')
  r = r.replace(/\\\\pm/g, '\u00B1')
  r = r.replace(/\\\\infty/g, '\u221E')
  r = r.replace(/\\\\sqrt\{([^}]+)\}/g, '\u221A($1)')
  r = r.replace(/\\\\sqrt/g, '\u221A')
  // Math operators
  r = r.replace(/\\\\times/g, '\u00D7')
  r = r.replace(/\\\\div/g, '\u00F7')
  r = r.replace(/\\\\cdot/g, '\u00B7')
  r = r.replace(/\\\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1/$2)')
  // Text/mathrm wrappers
  r = r.replace(/\\\\text\{([^}]+)\}/g, '$1')
  r = r.replace(/\\\\mathrm\{~?([^}]+)\}/g, '$1')
  r = r.replace(/\\\\textbf\{([^}]+)\}/g, '$1')
  // Brackets
  r = r.replace(/\\\\left\\(/g, '(')
  r = r.replace(/\\\\right\\)/g, ')')
  r = r.replace(/\\\\left\\[/g, '[')
  r = r.replace(/\\\\right\\]/g, ']')
  r = r.replace(/\\\\left\\{/g, '{')
  r = r.replace(/\\\\right\\}/g, '}')
  r = r.replace(/\\\\left\\./g, '')
  r = r.replace(/\\\\right\\./g, '')
  // Superscript/subscript
  r = r.replace(/\\^\\{([^}]+)\\}/g, '$1')
  r = r.replace(/_\\{([^}]+)\\}/g, '$1')
  // Greek letters
  r = r.replace(/\\\\pi/g, '\u03C0')
  r = r.replace(/\\\\alpha/g, '\u03B1')
  r = r.replace(/\\\\beta/g, '\u03B2')
  r = r.replace(/\\\\gamma/g, '\u03B3')
  r = r.replace(/\\\\theta/g, '\u03B8')
  r = r.replace(/\\\\delta/g, '\u03B4')
  // Spacing and misc
  r = r.replace(/\\\\,/g, ' ')
  r = r.replace(/\\\\;/g, ' ')
  r = r.replace(/\\\\quad/g, ' ')
  r = r.replace(/\\\\\\\\/g, ' ')
  // Circle numbers for options
  r = r.replace(/\\\\textcircled\{([^}]+)\}/g, '\u2460')
  // Remaining stray backslashes
  r = r.replace(/\\\\(?=[a-zA-Z])/g, '')
  return r
}`;

if (code.includes(oldFn)) {
  code = code.replace(oldFn, newFn);
  fs.writeFileSync(path, code, 'utf-8');
  console.log('Done! Comprehensive LaTeX cleanup applied');
} else {
  console.log('Old function not found! Trying manual replacement...');
  const start = code.indexOf('function cleanLatexUnits');
  const end = code.indexOf('\nfunction getImageUrl');
  if (start >= 0 && end >= 0) {
    code = code.slice(0, start) + newFn + '\n' + code.slice(end + 1);
    fs.writeFileSync(path, code, 'utf-8');
    console.log('Done via manual splice');
  } else {
    console.log('FAILED: start=' + start + ' end=' + end);
  }
}
