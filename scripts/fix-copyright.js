const fs = require('fs');

// Fix page.tsx copyright
const pagePath = 'C:/Users/psh08/.openclaw/workspace/apps/math-tutor/app/page.tsx';
let page = fs.readFileSync(pagePath, 'utf-8');
page = page.replace(
  "<span style={{ opacity: 0.5, fontSize: 10 }}>Powered by LightOn+ Lab</span>",
  "<span style={{ opacity: 0.6, fontSize: 10 }}>\u00A9 2026 LightOn+ Lab. All rights reserved.</span>"
);
fs.writeFileSync(pagePath, page, 'utf-8');
console.log('page.tsx updated');

// Also check other pages for footer areas
const pages = [
  'app/practice/page.tsx',
  'app/exam/page.tsx',
  'app/wrong-notes/page.tsx',
  'app/profile/page.tsx',
];

for (const p of pages) {
  const full = 'C:/Users/psh08/.openclaw/workspace/apps/math-tutor/' + p;
  if (!fs.existsSync(full)) { console.log(p, '- not found'); continue; }
  const code = fs.readFileSync(full, 'utf-8');
  if (code.includes('LightOn')) {
    console.log(p, '- already has LightOn reference');
  } else {
    console.log(p, '- no LightOn reference');
  }
}
