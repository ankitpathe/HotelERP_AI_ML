const fs = require('fs');
const code = fs.readFileSync('src/Components/User/Modules/ReservationCalendarModule.jsx', 'utf8');

const regex = /guestName:\s*['"]([^'"]+)['"]/g;
let match;
const set = new Set();
while ((match = regex.exec(code)) !== null) {
  set.add(match[1]);
}
console.log('Guest names in ReservationCalendarModule:', Array.from(set));
