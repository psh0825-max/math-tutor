const fs = require('fs');
const path = 'C:/Users/psh08/.openclaw/workspace/apps/math-tutor/app/api/practice/route.ts';
let code = fs.readFileSync(path, 'utf-8');

// Fix the verifyText line - the .replace chain was on '' not on the response
code = code.replace(
  "const verifyText = verifyResult.response?.candidates?.[0]?.content?.parts?.[0]?.text || ''.replace(/```json\\n?/g, '').replace(/```\\n?/g, '').trim()",
  "const verifyText = (verifyResult.response?.candidates?.[0]?.content?.parts?.[0]?.text || '').replace(/```json\\n?/g, '').replace(/```\\n?/g, '').trim()"
);

fs.writeFileSync(path, code, 'utf-8');
console.log('Fixed verifyText chain');
