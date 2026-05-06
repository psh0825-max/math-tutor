const fs = require('fs');
const path = require('path');

const content = fs.readFileSync(path.join(__dirname, '../data/kmwp/data/train.csv'), 'utf-8');

// Parse multi-line CSV
const records = [];
let current = '';
let inQuote = false;
let isFirst = true;

for (const char of content) {
  if (char === '"') {
    inQuote = !inQuote;
  }
  if (char === '\n' && !inQuote) {
    if (isFirst) {
      isFirst = false;
    } else if (current.trim()) {
      records.push(current.trim());
    }
    current = '';
  } else {
    current += char;
  }
}
if (current.trim() && !isFirst) {
  records.push(current.trim());
}

console.log('Total records:', records.length);

const classMap = {
  '1': '덧셈과 뺄셈', '2': '곱셈과 나눗셈', '3': '분수와 소수',
  '4': '소수', '5': '비와 비율', '6': '도형', '7': '측정', '8': '규칙과 대응'
};

const gradeMap = {};

const problems = [];
for (const rec of records) {
  // First field before first comma is class
  const firstComma = rec.indexOf(',');
  const classId = rec.substring(0, firstComma).trim();
  
  // Last field after last comma is answer  
  const lastComma = rec.lastIndexOf(',');
  const answer = rec.substring(lastComma + 1).trim();
  
  // Problem is between first comma and the code section
  // Code is in quotes: ,"code",
  const rest = rec.substring(firstComma + 1, lastComma);
  
  // Find where quoted code starts
  let problemText = '';
  const codeStart = rest.indexOf(',"');
  if (codeStart >= 0) {
    problemText = rest.substring(0, codeStart).trim();
  } else {
    // No code field with quotes, problem is everything
    const codeComma = rest.lastIndexOf(',');
    problemText = rest.substring(0, codeComma).trim();
  }
  
  // Clean problem text - remove surrounding quotes
  problemText = problemText.replace(/^"/, '').replace(/"$/, '').trim();
  
  if (problemText && answer && !isNaN(Number(answer))) {
    problems.push({
      id: `kmwp-${problems.length + 1}`,
      classId,
      topic: classMap[classId] || '기타',
      question: problemText,
      answer: answer,
      type: 'short-answer',
      difficulty: 'medium',
      grade: 'elementary', // KMWP is primarily elementary
      source: 'KMWP'
    });
  }
}

console.log('Parsed problems:', problems.length);

// Count by topic
const topicCounts = {};
for (const p of problems) {
  topicCounts[p.topic] = (topicCounts[p.topic] || 0) + 1;
}
console.log('\nTopic distribution:');
for (const [topic, count] of Object.entries(topicCounts).sort((a,b) => b[1]-a[1])) {
  console.log(`  ${topic}: ${count}`);
}

// Show samples
console.log('\nSample problems:');
const shuffled = [...problems].sort(() => Math.random() - 0.5);
for (let i = 0; i < 5; i++) {
  const p = shuffled[i];
  console.log(`  [${p.topic}] ${p.question.substring(0, 80)}... → ${p.answer}`);
}

// Also parse test.csv
const testContent = fs.readFileSync(path.join(__dirname, '../data/kmwp/data/test.csv'), 'utf-8');
let testRecords = [];
let cur = '';
let inQ = false;
let first = true;
for (const c of testContent) {
  if (c === '"') inQ = !inQ;
  if (c === '\n' && !inQ) {
    if (first) first = false;
    else if (cur.trim()) testRecords.push(cur.trim());
    cur = '';
  } else cur += c;
}
if (cur.trim() && !first) testRecords.push(cur.trim());

for (const rec of testRecords) {
  const firstComma = rec.indexOf(',');
  const classId = rec.substring(0, firstComma).trim();
  const lastComma = rec.lastIndexOf(',');
  const answer = rec.substring(lastComma + 1).trim();
  const rest = rec.substring(firstComma + 1, lastComma);
  let problemText = '';
  const codeStart = rest.indexOf(',"');
  if (codeStart >= 0) problemText = rest.substring(0, codeStart).trim();
  else { const cc = rest.lastIndexOf(','); problemText = rest.substring(0, cc).trim(); }
  problemText = problemText.replace(/^"/, '').replace(/"$/, '').trim();
  
  if (problemText && answer && !isNaN(Number(answer))) {
    problems.push({
      id: `kmwp-${problems.length + 1}`,
      classId,
      topic: classMap[classId] || '기타',
      question: problemText,
      answer: answer,
      type: 'short-answer',
      difficulty: 'medium',
      grade: 'elementary',
      source: 'KMWP'
    });
  }
}

console.log('\nTotal (train+test):', problems.length);

// Save
const outPath = path.join(__dirname, '../src/data/problem-bank.json');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(problems));
console.log('Saved to:', outPath);
console.log('File size:', (fs.statSync(outPath).size / 1024).toFixed(1) + 'KB');
