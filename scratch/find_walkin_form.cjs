const fs = require('fs');
const code = fs.readFileSync('src/Components/User/Modules/ReservationCalendarModule.jsx', 'utf8');

const regex = /walkInForm/g;
let match;
while ((match = regex.exec(code)) !== null) {
  console.log('walkInForm at', match.index, ':', code.substring(match.index - 30, match.index + 80).replace(/\n/g, ' '));
}
