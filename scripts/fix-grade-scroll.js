const fs = require('fs');
const path = 'C:/Users/psh08/.openclaw/workspace/apps/math-tutor/components/OnboardingFlow.tsx';
let code = fs.readFileSync(path, 'utf-8');

// Make grade list scrollable with smaller cards
code = code.replace(
  `<div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>`,
  `<div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16, maxHeight: 'calc(100vh - 320px)', overflowY: 'auto', paddingRight: 4 }}>`
);

// Shrink card padding and height
code = code.replace(
  `padding: '16px',
                    borderRadius: 16,`,
  `padding: '12px 14px',
                    borderRadius: 14,`
);

// Shrink emoji container
code = code.replace(
  `width: 44,
                      height: 44,
                      borderRadius: 12,`,
  `width: 38,
                      height: 38,
                      borderRadius: 10,`
);

// Shrink emoji font
code = code.replace(
  `fontSize: 22,
                      flexShrink: 0,`,
  `fontSize: 18,
                      flexShrink: 0,`
);

// Reduce gap between emoji and text
code = code.replace(
  `gap: 14,`,
  `gap: 12,`
);

fs.writeFileSync(path, code, 'utf-8');
console.log('Grade list now scrollable with compact cards');
