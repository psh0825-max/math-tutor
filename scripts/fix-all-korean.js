const fs = require('fs');
const path = 'C:/Users/psh08/.openclaw/workspace/apps/math-tutor/app/api/practice/route.ts';
let code = fs.readFileSync(path, 'utf-8');
const lines = code.split('\n');

// Go through each line and fix known patterns
for (let i = 0; i < lines.length; i++) {
  const l = lines[i];
  
  // error messages
  if (l.includes("{ error:") && l.includes("500")) {
    lines[i] = l.replace(/\{ error: '[^']*' \}/, "{ error: 'API 키 미설정' }");
  }
  if (l.includes("{ error:") && l.includes("404")) {
    lines[i] = l.replace(/\{ error: '[^']*' \}/, "{ error: '해당 단원의 문제가 없어요' }");
  }
  
  // Comments
  if (l.trim().startsWith('//') && !l.includes('문제') && !l.includes('초등') && !l.includes('중등') && !l.includes('학년')) {
    // Check if it's a garbled comment line (has high unicode chars)
    if (/[\u8000-\uFFFF]/.test(l) && !(/[\uAC00-\uD7AF]/.test(l))) {
      // All CJK but no valid Korean range -> garbled
      if (l.includes('mode')) {
        lines[i] = "    // mode: 'bank' = 문제 은행만, 'ai' = AI 생성, 'hybrid' = 혼합";
      } else if (l.includes('image') || l.includes('Image')) {
        lines[i] = l; // keep as is
      }
    }
  }
  
  // Prompt strings - find lines with template literals or long strings with garbled text
  // These are harder - let's just find and log them
}

code = lines.join('\n');

// Do bulk replacements for known garbled -> correct
const replacements = [
  // Common garbled error messages
  [/API \?\?誘몄꽕\?\?/g, 'API 키 미설정'],
  [/臾몄젣 \?\?됰쭔/g, '문제 은행만'],
  [/AI \?\?앹꽦/g, 'AI 생성'],
  [/\?\?쇳빀/g, '혼합'],
  [/\?\?대떦 \?\?⑥썝\?\? 臾몄젣媛 \?\?놁뼱\?\?/g, '해당 단원의 문제가 없어요'],
];

for (const [pattern, replacement] of replacements) {
  code = code.replace(pattern, replacement);
}

fs.writeFileSync(path, code, 'utf-8');

// Final check - count lines with potential garbled Korean
const finalLines = code.split('\n');
let garbledCount = 0;
for (let i = 0; i < finalLines.length; i++) {
  // Check for EUC-KR garbled chars (common patterns)
  if (/[\u81FE\u8AAC\u5A9B\u5146\u8A98\u803F]/.test(finalLines[i])) {
    garbledCount++;
    console.log('GARBLED line ' + (i+1) + ': ' + finalLines[i].trim().substring(0, 80));
  }
}
console.log('Total garbled lines remaining:', garbledCount);
console.log('Total lines:', finalLines.length);
