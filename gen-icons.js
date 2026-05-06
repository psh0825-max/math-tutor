// Generate PNG icons from SVG using canvas-less approach
// For PWA we'll use SVG directly and reference in manifest
const fs = require('fs');
const svgBase = (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#6c5ce7"/><stop offset="100%" stop-color="#a29bfe"/></linearGradient></defs><rect width="512" height="512" rx="108" fill="url(#g)"/><text x="256" y="310" text-anchor="middle" font-size="240" font-weight="800" fill="white" font-family="serif">π</text></svg>`;

// Write SVGs as fallback (browsers handle SVG icons)
fs.writeFileSync('public/icon-192.svg', svgBase(192));
fs.writeFileSync('public/icon-512.svg', svgBase(512));
console.log('Icons generated');
