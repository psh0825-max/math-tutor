const fs = require('fs');
const path = 'C:/Users/psh08/.openclaw/workspace/apps/math-tutor/app/api/practice/route.ts';
let code = fs.readFileSync(path, 'utf-8');

// Fix all known broken Korean strings
const fixes = [
  [/API [^\}'"]*미설정[^\}'"]*|API \?\?[^'"}]*/g, "API 키 미설정"],
  [/해당 [^\}'"]*문제가[^\}'"]*없어요[^\}'"]*|해당 \?\?[^'"}]*/g, "해당 단원의 문제가 없어요"],
  [/'AI가 [^\}'"]*맞춤[^\}'"]*|AI媛[^'"}]*|AI\?\?[^'"}]*/g, ""],
];

// More targeted approach: find lines with garbled text and fix them
const lines = code.split('\n');
for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  
  // Fix: { error: 'API 키 미설정' }
  if (line.includes("error: 'API") && line.includes('500')) {
    lines[i] = "      return NextResponse.json({ error: 'API 키 미설정' }, { status: 500 })";
  }
  // Fix: { error: '해당 단원의 문제가 없어요' }
  if (line.includes("error: '") && line.includes('404')) {
    lines[i] = "        return NextResponse.json({ error: '해당 단원의 문제가 없어요' }, { status: 404 })";
  }
  // Fix comments with garbled Korean
  if (line.includes('// mode:') && line.includes('bank')) {
    lines[i] = "    // mode: 'bank' = 문제 은행만, 'ai' = AI 생성, 'hybrid' = 혼합";
  }
}

code = lines.join('\n');
fs.writeFileSync(path, code, 'utf-8');

// Verify no garbled text remains
const result = fs.readFileSync(path, 'utf-8');
const garbled = result.match(/[誘몄꽕쇳빀됰쭔앹꽦⑥썝놁뼱젣媛臾]/g);
if (garbled) {
  console.log('WARNING: Still has garbled chars:', [...new Set(garbled)].join(''));
} else {
  console.log('All Korean text fixed!');
}
