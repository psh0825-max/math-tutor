const fs = require('fs');
const path = 'C:/Users/psh08/.openclaw/workspace/apps/math-tutor/app/api/practice/route.ts';
let code = fs.readFileSync(path, 'utf-8');

// Replace GRADE_MAP to include elem-low, elem-high, mid, high, sat keys
const oldMap = `const GRADE_MAP: Record<string, string[]> = {
  '1': ['elementary', 'elem-low'],
  '2': ['elementary', 'elem-low'],
  '3': ['elementary', 'elem-low'],
  '4': ['elementary', 'elem-low', 'elem-high'],
  '5': ['elementary', 'elem-high'],
  '6': ['elementary', 'elem-high'],
  '7': ['mid'], '8': ['mid'], '9': ['mid'],
  '10': ['high'], '11': ['high'], '12': ['high'],
}`;

const newMap = `const GRADE_MAP: Record<string, string[]> = {
  // Client sends these IDs from GRADES constant
  'elem-low': ['elementary', 'elem-low'],
  'elem-high': ['elementary', 'elem-high'],
  'mid': ['mid'],
  'high': ['high'],
  'sat': ['high'],
  // Also support numeric grades (legacy)
  '1': ['elementary', 'elem-low'],
  '2': ['elementary', 'elem-low'],
  '3': ['elementary', 'elem-low'],
  '4': ['elementary', 'elem-low', 'elem-high'],
  '5': ['elementary', 'elem-high'],
  '6': ['elementary', 'elem-high'],
  '7': ['mid'], '8': ['mid'], '9': ['mid'],
  '10': ['high'], '11': ['high'], '12': ['high'],
}`;

code = code.replace(oldMap, newMap);
fs.writeFileSync(path, code, 'utf-8');
console.log('GRADE_MAP fixed! Added elem-low, elem-high, mid, high, sat keys');
