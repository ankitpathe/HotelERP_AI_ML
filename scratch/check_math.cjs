const fs = require('fs');
const code = fs.readFileSync('src/Components/User/Modules/RestaurantPosModule.jsx', 'utf8');

const regex = /(gst|tax|cgst|sgst|serviceCharge|discount|grandTotal|subtotal)\s*=/gi;
const matches = [];
let m;
while ((m = regex.exec(code)) !== null) {
  matches.push(m[0]);
}
console.log('Math assignments found:', matches.length);

// Let's find calculation blocks
const lines = code.split('\n');
lines.forEach((l, idx) => {
  if (l.includes('grandTotal') || l.includes('calcTotal') || l.includes('cgst') || l.includes('serviceCharge')) {
    if (idx < 500 || (idx > 1000 && idx < 2000)) {
      console.log(`${idx + 1}: ${l.trim()}`);
    }
  }
});
