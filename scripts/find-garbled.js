const fs = require('fs');
const code = fs.readFileSync('C:/Users/psh08/.openclaw/workspace/apps/math-tutor/app/api/practice/route.ts', 'utf-8');
const lines = code.split('\n');

// Check for non-standard Korean (garbled EUC-KR/UTF-8 mix)
for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  // Garbled Korean patterns - CJK Compatibility Ideographs and specific garbled sequences
  if (/[\uCE58\uBAA8\uD574\uB2F9\uC548\uB0B4\uC5B4\uC694]/.test(line)) continue; // Valid Korean
  if (/[\u81FE\u8AAC\u5A9B\u5146]/.test(line)) {
    console.log((i+1) + ': ' + line.trim().substring(0, 100));
  }
}
