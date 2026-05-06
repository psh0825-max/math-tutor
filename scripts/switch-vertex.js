const fs = require('fs');
const path = 'C:/Users/psh08/.openclaw/workspace/apps/math-tutor/app/api/practice/route.ts';
let code = fs.readFileSync(path, 'utf-8');

// 1. Replace import
code = code.replace(
  "import { GoogleGenerativeAI } from '@google/generative-ai'",
  "import { VertexAI } from '@google-cloud/vertexai'"
);

// 2. Replace genAI initialization
code = code.replace(
  "const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '')",
  "const vertexAI = new VertexAI({ project: 'momoi-486213', location: 'asia-northeast3' })"
);

// 3. Replace model initialization in generate section
code = code.replace(
  "const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })",
  "const model = vertexAI.getGenerativeModel({ model: 'gemini-2.5-flash' })"
);

// 4. Replace verification model
code = code.replace(
  "const verifyModel = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })",
  "const verifyModel = vertexAI.getGenerativeModel({ model: 'gemini-2.5-flash' })"
);

// 5. Replace response.text() → response.candidates[0].content.parts[0].text
code = code.replace(
  "const responseText = result.response.text()",
  "const responseText = result.response?.candidates?.[0]?.content?.parts?.[0]?.text || ''"
);

code = code.replace(
  "const verifyText = verifyResult.response.text()",
  "const verifyText = verifyResult.response?.candidates?.[0]?.content?.parts?.[0]?.text || ''"
);

// 6. Remove GEMINI_API_KEY check (Vertex AI uses ADC, no API key needed)
code = code.replace(
  `if (!process.env.GEMINI_API_KEY) {\n      return NextResponse.json({ error: 'API 키 미설정' }, { status: 500 })\n    }\n\n    `,
  ''
);

fs.writeFileSync(path, code, 'utf-8');

// Verify
const verify = fs.readFileSync(path, 'utf-8');
console.log('Has VertexAI import:', verify.includes("from '@google-cloud/vertexai'"));
console.log('Has old GoogleGenerativeAI:', verify.includes('GoogleGenerativeAI'));
console.log('Has GEMINI_API_KEY check:', verify.includes('GEMINI_API_KEY'));
console.log('Lines:', verify.split('\n').length);
