const fs = require('fs');
const path = require('path');

const INPUT = path.join(__dirname, '../src/data/problem-bank.json');
const OUTPUT = path.join(__dirname, '../public/problem-bank.json');

const data = JSON.parse(fs.readFileSync(INPUT, 'utf-8'));
console.log('Before:', data.length, 'problems,', (fs.statSync(INPUT).size / 1024 / 1024).toFixed(1) + 'MB');

const optimized = data.map((p, i) => {
  const entry = {
    i: i + 1,
    q: (p.question || '').trim(),
    a: (p.answer || '').trim(),
    e: (p.explanation || '').trim(),
    t: p.type === 'multiple-choice' ? 'm' : p.type === 'descriptive' ? 'd' : 's',
    d: p.difficulty === 'easy' ? 'e' : p.difficulty === 'hard' ? 'h' : 'm',
    g: p.grade || 'elementary',
    tp: (p.topic || p.sector || '').substring(0, 40),
    s: p.source === 'KMWP' ? 'K' : p.source === 'JKC-MWP' ? 'J' : p.source === 'AI-Hub' ? 'A' : 'O',
  };
  if (p.imageFile) entry.img = p.imageFile;
  return entry;
}).filter(p => p.q.length >= 5);

console.log('After:', optimized.length, 'problems');

fs.writeFileSync(OUTPUT, JSON.stringify(optimized));
console.log('Size:', (fs.statSync(OUTPUT).size / 1024 / 1024).toFixed(1) + 'MB');
