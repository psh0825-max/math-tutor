const fs = require('fs');
const path = 'C:/Users/psh08/.openclaw/workspace/apps/math-tutor/app/api/chat/route.ts';
let code = fs.readFileSync(path, 'utf-8');

code = code.replace(
  "import { GoogleGenerativeAI } from '@google/generative-ai'",
  "import { VertexAI } from '@google-cloud/vertexai'"
);

// Replace initialization patterns
code = code.replace(
  /const genAI = new GoogleGenerativeAI\([^)]+\)/g,
  "const vertexAI = new VertexAI({ project: 'momoi-486213', location: 'asia-northeast3' })"
);

code = code.replace(
  /genAI\.getGenerativeModel/g,
  'vertexAI.getGenerativeModel'
);

// Fix response access
code = code.replace(
  /result\.response\.text\(\)/g,
  "result.response?.candidates?.[0]?.content?.parts?.[0]?.text || ''"
);

fs.writeFileSync(path, code, 'utf-8');
console.log('Chat API switched to Vertex AI');
