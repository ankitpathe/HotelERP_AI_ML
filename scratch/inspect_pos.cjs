const fs = require('fs');
const code = fs.readFileSync('src/Components/User/Modules/RestaurantPosModule.jsx', 'utf8');

const regex = /localStorage\.(getItem|setItem)\(['"]([^'"]+)['"]/g;
const keys = new Set();
let match;
while ((match = regex.exec(code)) !== null) {
  keys.add(match[2]);
}
console.log('LocalStorage keys:', Array.from(keys));

// Check hotkeys (F3, F4, F5, F7, F8, Esc)
const fKeys = ['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12', 'Escape'];
for (const k of fKeys) {
  const count = (code.match(new RegExp(k, 'g')) || []).length;
  console.log(`Key ${k}: ${count} occurrences`);
}
