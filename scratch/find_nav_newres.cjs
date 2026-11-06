const fs = require('fs');
const code = fs.readFileSync('src/Components/User/Modules/ReservationCalendarModule.jsx', 'utf8');

const regex = /navigate\(['"]\/new-reservation['"][^)]*\)/g;
let match;
while ((match = regex.exec(code)) !== null) {
  console.log('navigate at', match.index, ':', match[0]);
}
