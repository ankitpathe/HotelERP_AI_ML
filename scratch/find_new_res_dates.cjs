const fs = require('fs');
const code = fs.readFileSync('src/Components/User/Modules/NewReservationModule.jsx', 'utf8');

const matches = code.match(/checkIn[A-Za-z0-9_]*|checkOut[A-Za-z0-9_]*/gi);
console.log('Matches in NewReservationModule:', [...new Set(matches)]);
