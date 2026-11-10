const fs = require('fs');
const code = fs.readFileSync('src/Components/User/Modules/RestaurantPosModule.jsx', 'utf8');

const lines = code.split('\n');
lines.forEach((l, idx) => {
  if (l.includes('calculations.discountedSubtotal') || l.includes('calculations.serviceCharge') || l.includes('calculations.gstAmount') || l.includes('calculations.grandTotal')) {
    if (idx > 2000 && idx < 4000) {
      console.log(`${idx + 1}: ${l.trim()}`);
    }
  }
});
