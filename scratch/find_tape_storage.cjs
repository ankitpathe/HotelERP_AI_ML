const fs = require('fs');
const code = fs.readFileSync('src/Components/User/Modules/ReservationCalendarModule.jsx', 'utf8');

const matches = code.match(/localStorage\.[a-zA-Z]+\([^)]*\)/g);
console.log('localStorage in ReservationCalendarModule:', [...new Set(matches)]);
