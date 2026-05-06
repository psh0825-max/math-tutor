const fs = require('fs');
const glob = require('path');

const files = [
  'app/page.tsx',
  'app/profile/page.tsx',
];

const base = 'C:/Users/psh08/.openclaw/workspace/apps/math-tutor/';

for (const f of files) {
  const full = base + f;
  let code = fs.readFileSync(full, 'utf-8');
  const before = code;
  code = code.replace(/LightOn\+\s*Lab/g, 'lightonpluslab');
  if (code !== before) {
    fs.writeFileSync(full, code, 'utf-8');
    console.log(f, '- updated');
  } else {
    console.log(f, '- no change');
  }
}
