const fs = require('fs');
const code = fs.readFileSync('src/Context/HotelContext.jsx', 'utf8');

const idx = code.indexOf('const [arrivals, setArrivals] = useState(');
console.log(code.substring(idx, idx + 1800));
