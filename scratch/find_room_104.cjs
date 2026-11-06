const fs = require('fs');
const code = fs.readFileSync('src/Components/User/Modules/ReservationCalendarModule.jsx', 'utf8');

const regex = /roomNo:\s*['"]104['"]/g;
let match;
while ((match = regex.exec(code)) !== null) {
  console.log('Room 104 booking at', match.index, ':', code.substring(match.index - 80, match.index + 250).replace(/\n/g, ' '));
}
