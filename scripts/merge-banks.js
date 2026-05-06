const fs = require('fs');
const path = require('path');

// 1. Re-parse KMWP from source (not merged file)
const kmwpPath = path.join(__dirname, '../src/data/problem-bank.json');

// Parse KMWP fresh from train+test CSV
function parseKMWP() {
  const problems = [];
  const classMap = {
    '1': '덧셈과 뺄셈', '2': '곱셈과 나눗셈', '3': '분수와 소수',
    '4': '소수', '5': '비와 비율', '6': '도형', '7': '측정', '8': '규칙과 대응'
  };
  
  for (const file of ['train.csv', 'test.csv']) {
    const content = fs.readFileSync(path.join(__dirname, '../data/kmwp/data', file), 'utf-8');
    let current = '', inQuote = false, isFirst = true;
    for (const char of content) {
      if (char === '"') inQuote = !inQuote;
      if (char === '\n' && !inQuote) {
        if (isFirst) { isFirst = false; }
        else if (current.trim()) {
          const rec = current.trim();
          const fc = rec.indexOf(',');
          const classId = rec.substring(0, fc).trim();
          const lc = rec.lastIndexOf(',');
          const answer = rec.substring(lc + 1).trim();
          const rest = rec.substring(fc + 1, lc);
          let problemText = '';
          const cs = rest.indexOf(',"');
          if (cs >= 0) problemText = rest.substring(0, cs).trim();
          else { const cc = rest.lastIndexOf(','); problemText = rest.substring(0, cc).trim(); }
          problemText = problemText.replace(/^"/, '').replace(/"$/, '').trim();
          if (problemText && answer && !isNaN(Number(answer))) {
            problems.push({
              classId, topic: classMap[classId] || '기타',
              question: problemText, answer, type: 'short-answer',
              difficulty: 'medium', grade: 'elementary', source: 'KMWP'
            });
          }
        }
        current = '';
      } else current += char;
    }
    if (current.trim() && !isFirst) {
      // handle last record same way...
    }
  }
  return problems;
}

const kmwp = parseKMWP();
console.log('KMWP problems:', kmwp.length);

// 2. Parse jkc-ai data
const jkcPath = path.join(__dirname, '../data/jkc-mwp/public_mwp_data.json');
let jkcContent = fs.readFileSync(jkcPath, 'utf-8');
// Remove BOM if present
if (jkcContent.charCodeAt(0) === 0xFEFF) jkcContent = jkcContent.slice(1);
const jkcRaw = JSON.parse(jkcContent);
const jkcProblems = [];

const jkcClassMap = {
  '산술연산': { topic: '사칙연산', grade: 'elementary' },
  '비교': { topic: '비와 비율', grade: 'elementary' },
  '연립방정식': { topic: '방정식', grade: 'middle' },
  '조합': { topic: '경우의 수', grade: 'middle' },
  '확률': { topic: '확률', grade: 'middle' },
  '기하': { topic: '도형', grade: 'elementary' },
  '측정': { topic: '측정', grade: 'elementary' },
  '수열': { topic: '수열', grade: 'high' },
  '순서정하기': { topic: '순서와 비교', grade: 'elementary' },
  '조합하기': { topic: '경우의 수', grade: 'elementary' },
  '수찾기1': { topic: '수와 연산', grade: 'elementary' },
  '수찾기2': { topic: '수와 연산', grade: 'elementary' },
  '수찾기3': { topic: '수와 연산', grade: 'elementary' },
  '크기비교': { topic: '수의 크기 비교', grade: 'elementary' },
  '도형산술': { topic: '도형과 측정', grade: 'elementary' },
};

let jkcCount = 0;
for (const [key, val] of Object.entries(jkcRaw)) {
  const v = val;
  const classInfo = jkcClassMap[v.class] || { topic: v.class || '기타', grade: 'elementary' };
  
  // 답이 유효한 경우만
  if (v.question && v.answer) {
    jkcCount++;
    jkcProblems.push({
      id: `jkc-${jkcCount}`,
      classId: v.class,
      topic: classInfo.topic,
      question: v.question.trim(),
      answer: String(v.answer).trim(),
      equation: v.equation || '',
      type: 'short-answer',
      difficulty: 'medium',
      grade: classInfo.grade,
      source: 'JKC-MWP'
    });
  }
}

console.log('JKC problems:', jkcProblems.length);

// Class distribution for JKC
const jkcClasses = {};
for (const p of jkcProblems) {
  const k = `${p.classId} → ${p.topic}`;
  jkcClasses[k] = (jkcClasses[k] || 0) + 1;
}
console.log('\nJKC topic distribution:');
for (const [k, v] of Object.entries(jkcClasses).sort((a,b) => b[1] - a[1])) {
  console.log(`  ${k}: ${v}`);
}

// 3. Merge all
const allProblems = [...kmwp, ...jkcProblems];

// Re-assign IDs
allProblems.forEach((p, i) => {
  p.id = `bank-${i + 1}`;
});

console.log(`\nTotal merged: ${allProblems.length}`);

// Final topic distribution
const topicCounts = {};
for (const p of allProblems) {
  topicCounts[p.topic] = (topicCounts[p.topic] || 0) + 1;
}
console.log('\nFinal topic distribution:');
for (const [topic, count] of Object.entries(topicCounts).sort((a,b) => b[1] - a[1])) {
  console.log(`  ${topic}: ${count}`);
}

// Grade distribution
const gradeCounts = {};
for (const p of allProblems) {
  gradeCounts[p.grade] = (gradeCounts[p.grade] || 0) + 1;
}
console.log('\nGrade distribution:');
for (const [g, c] of Object.entries(gradeCounts)) {
  console.log(`  ${g}: ${c}`);
}

// Show random samples
console.log('\nRandom samples:');
const shuffled = [...allProblems].sort(() => Math.random() - 0.5);
for (let i = 0; i < 8; i++) {
  const p = shuffled[i];
  console.log(`  [${p.source}|${p.topic}] ${p.question.substring(0, 70)}... → ${p.answer}`);
}

// Save
fs.writeFileSync(kmwpPath, JSON.stringify(allProblems));
const fileSize = (fs.statSync(kmwpPath).size / 1024).toFixed(1);
console.log(`\nSaved ${allProblems.length} problems to problem-bank.json (${fileSize}KB)`);
