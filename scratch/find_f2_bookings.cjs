const fs = require('fs');
const code = fs.readFileSync('src/Components/User/Modules/ReservationCalendarModule.jsx', 'utf8');

const regex = /F2|New Booking|New Reservation/gi;
let match;
while ((match = regex.exec(code)) !== null) {
  console.log('Match at', match.index, ':', code.substring(match.index - 40, match.index + 80).replace(/\n/g, ' '));
}
