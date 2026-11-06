const fs = require('fs');
const code = fs.readFileSync('src/Context/HotelContext.jsx', 'utf8');

const idx = code.indexOf('const [recentBookings, setRecentBookings] = useState(');
console.log(code.substring(idx, idx + 1800));
