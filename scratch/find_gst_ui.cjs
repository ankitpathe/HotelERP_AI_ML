const fs = require('fs');
const code = fs.readFileSync('src/Components/User/Modules/RestaurantPosModule.jsx', 'utf8');

const lines = code.split('\n');
lines.forEach((l, idx) => {
  if (l.includes('Grand Total') || l.includes('CGST') || l.includes('SGST')) {
    if (idx > 3000 && idx < 6000) {
      console.log(`${idx + 1}: ${l.trim()}`);
    }
  }
});
