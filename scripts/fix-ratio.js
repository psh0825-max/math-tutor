const fs = require('fs');
const path = 'C:/Users/psh08/.openclaw/workspace/apps/math-tutor/app/api/practice/route.ts';
let code = fs.readFileSync(path, 'utf-8');

// 1. Add aiCount before prompt
code = code.replace(
  "const prompt = `당신은 한국 수학 교과서",
  "const aiCount = mode === 'hybrid' ? Math.ceil(count / 2) : count\n\n    const prompt = `당신은 한국 수학 교과서"
);

// 2. Use aiCount in prompt
code = code.replace(
  '학습문제 ${count}개를',
  '학습문제 ${aiCount}개를'
);

// 3. Update hybrid bank count from 1 to half
code = code.replace(
  'const bankProblems = getBankProblems(topic, 1, grade)',
  'const bankCount = Math.floor(count / 2) || 1\n      const bankProblems = getBankProblems(topic, bankCount, grade)'
);

// 4. Update comment
code = code.replace(
  '// 하이브리드 모드: AI 문제 + 문제은행 1개 추가',
  '// 하이브리드 모드: AI 문제 + 문제은행 1:1 비율'
);

// 5. Push all bank problems, not just [0]
code = code.replace(
  /if \(bankProblems\.length > 0\) \{\s*const bp = bankProblems\[0\]\s*problems\.push\(\{/,
  'bankProblems.forEach((bp: any) => {\n        problems.push({'
);

// Fix the closing of the if block — need to change } to })
// Find the pattern after the push block
code = code.replace(
  /imageUrl: getImageUrl\(bp\.imageFile \|\| bp\.img\),\s*\}\)\s*\}/,
  'imageUrl: getImageUrl(bp.imageFile || bp.img),\n        })\n      })'
);

fs.writeFileSync(path, code, 'utf-8');
console.log('Done! 1:1 ratio applied');

// Verify
const verify = fs.readFileSync(path, 'utf-8');
const lines = verify.split('\n');
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('aiCount') || lines[i].includes('bankCount') || lines[i].includes('1:1')) {
    console.log((i+1) + ': ' + lines[i].trim());
  }
}
