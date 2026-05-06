const fs = require('fs');
const path = 'C:/Users/psh08/.openclaw/workspace/apps/math-tutor/app/api/chat/route.ts';
let code = fs.readFileSync(path, 'utf-8');

// Fix the import - it has Content type too
code = code.replace(
  "import { GoogleGenerativeAI, Content } from '@google/generative-ai'",
  "import { VertexAI, Content } from '@google-cloud/vertexai'"
);

fs.writeFileSync(path, code, 'utf-8');
console.log('Fixed chat import');
console.log('Line 1:', code.split('\n')[0]);
