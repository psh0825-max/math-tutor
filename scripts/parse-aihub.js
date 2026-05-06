const fs = require('fs');
const path = require('path');

const AIHUB_DIR = path.join(__dirname, '../data/aihub');
const OUTPUT = path.join(__dirname, '../src/data/problem-bank.json');

// Grade mapping
const gradeMap = {
  'P3': { label: '초등 3학년', grade: 'elem-low' },
  'P4': { label: '초등 4학년', grade: 'elem-high' },
  'P5': { label: '초등 5학년', grade: 'elem-high' },
  'P6': { label: '초등 6학년', grade: 'elem-high' },
  'M1': { label: '중학 1학년', grade: 'mid' },
  'M2': { label: '중학 2학년', grade: 'mid' },
  'M3': { label: '중학 3학년', grade: 'mid' },
  'H1': { label: '고등 공통수학', grade: 'high' },
  'H': { label: '고등 공통수학', grade: 'high' },
};

// Difficulty mapping (1=하, 2=중, 3=상)
const diffMap = { 1: 'easy', 2: 'medium', 3: 'hard' };

// Type mapping
const typeMap = {
  '단답형': 'short-answer',
  '선택형': 'multiple-choice',
  '서술형': 'descriptive',
};

function parseAihubDir(qDir, aDir) {
  const problems = [];
  
  if (!fs.existsSync(qDir)) {
    console.log(`Skip (not found): ${qDir}`);
    return [];
  }
  
  const qFiles = fs.readdirSync(qDir).filter(f => f.endsWith('.json'));
  console.log(`Processing ${qDir}: ${qFiles.length} files`);
  
  // Build answer lookup
  const answers = {};
  if (aDir && fs.existsSync(aDir)) {
    const aFiles = fs.readdirSync(aDir).filter(f => f.endsWith('.json'));
    for (const af of aFiles) {
      try {
        let raw = fs.readFileSync(path.join(aDir, af), 'utf-8');
        if (raw.charCodeAt(0) === 0xFEFF) raw = raw.slice(1);
        const aData = JSON.parse(raw);
        answers[aData.id] = aData.answer_info?.[0]?.answer_text || '';
      } catch (e) {}
    }
    console.log(`  Answers loaded: ${Object.keys(answers).length}`);
  }
  
  for (const qf of qFiles) {
    try {
      let raw = fs.readFileSync(path.join(qDir, qf), 'utf-8');
      if (raw.charCodeAt(0) === 0xFEFF) raw = raw.slice(1);
      const qData = JSON.parse(raw);
      const info = qData.question_info?.[0];
      const ocr = qData.OCR_info?.[0];
      
      if (!info || !ocr) continue;
      
      const questionText = ocr.question_text;
      if (!questionText || questionText.length < 10) continue;
      
      const gradeCode = info.question_grade;
      const gradeInfo = gradeMap[gradeCode] || { label: gradeCode, grade: 'elementary' };
      
      // Extract answer from answer file
      const answerText = answers[qData.id] || '';
      
      // Try to extract final answer from answer text
      let shortAnswer = '';
      // Look for patterns like "= 507" or "답: 507"
      const numMatch = answerText.match(/[=＝]\s*(\d+[\.\d]*)/);
      if (numMatch) shortAnswer = numMatch[1];
      
      problems.push({
        id: `aihub-${qData.id}`,
        question: questionText.replace(/\$/g, '').trim(), // Remove $ signs for now
        answer: shortAnswer,
        explanation: answerText.replace(/\$/g, '').trim(),
        type: typeMap[info.question_type1] || 'short-answer',
        difficulty: diffMap[info.question_difficulty] || 'medium',
        grade: gradeInfo.grade,
        gradeLabel: gradeInfo.label,
        topic: info.question_topic_name || '',
        sector: info.question_sector2 || '',
        step: info.question_step || '',
        source: 'AI-Hub',
        imageFile: qData.question_filename || null
      });
    } catch (e) {
      // Skip invalid files
    }
  }
  
  return problems;
}

// Parse all available grade directories
const gradeDirs = [
  { q: 'q3', a: 'a3' },
  { q: 'q4', a: 'a4' },
  { q: 'q5', a: 'a5' },
  { q: 'q6', a: 'a6' },
  { q: 'qm1', a: 'am1' },
  { q: 'qm2', a: 'am2' },
  { q: 'qm3', a: 'am3' },
  { q: 'qh', a: 'ah' },
];

let aihubProblems = [];
for (const { q, a } of gradeDirs) {
  const qDir = path.join(AIHUB_DIR, q);
  const aDir = path.join(AIHUB_DIR, a);
  const problems = parseAihubDir(qDir, aDir);
  aihubProblems = aihubProblems.concat(problems);
}

console.log(`\nTotal AI Hub problems: ${aihubProblems.length}`);

// Topic distribution
const topicCounts = {};
for (const p of aihubProblems) {
  const key = `[${p.gradeLabel}] ${p.topic || p.sector}`;
  topicCounts[key] = (topicCounts[key] || 0) + 1;
}
console.log('\nTop topics:');
Object.entries(topicCounts)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 20)
  .forEach(([t, c]) => console.log(`  ${t}: ${c}`));

// Merge with existing problem bank
let existing = [];
if (fs.existsSync(OUTPUT)) {
  existing = JSON.parse(fs.readFileSync(OUTPUT, 'utf-8'));
  // Remove old aihub entries
  existing = existing.filter(p => p.source !== 'AI-Hub');
}
console.log(`\nExisting (non-aihub): ${existing.length}`);

const merged = [...existing, ...aihubProblems];
merged.forEach((p, i) => p.id = `bank-${i + 1}`);

console.log(`Total merged: ${merged.length}`);

fs.writeFileSync(OUTPUT, JSON.stringify(merged));
const fileSize = (fs.statSync(OUTPUT).size / 1024).toFixed(1);
console.log(`Saved to problem-bank.json (${fileSize}KB)`);

// Samples
console.log('\nAI Hub samples:');
const shuffled = aihubProblems.sort(() => Math.random() - 0.5);
for (let i = 0; i < 5; i++) {
  const p = shuffled[i];
  if (p) console.log(`  [${p.gradeLabel}|${p.topic?.substring(0,20)}] ${p.question.substring(0, 80)}...`);
}
