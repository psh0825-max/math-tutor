const fs = require('fs');
const path = 'C:/Users/psh08/.openclaw/workspace/apps/math-tutor/app/profile/page.tsx';
let code = fs.readFileSync(path, 'utf-8');

// Find current footer text
const lines = code.split('\n');
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('LightOn') || lines[i].includes('v3.0') || lines[i].includes('Gemini') || lines[i].includes('Powered')) {
    console.log((i+1) + ': ' + lines[i]);
  }
}

// Replace footer text
code = code.replace(
  "수학친구 v3.0 · LightOn+ Lab",
  "\u00A9 2026 LightOn+ Lab. All rights reserved."
);

code = code.replace(
  "Powered by Gemini AI",
  "수학친구 v3.5 · Powered by Gemini AI"
);

fs.writeFileSync(path, code, 'utf-8');
console.log('\nUpdated!');
