const http = require('http');

http.get('http://localhost:5173/restaurant-pos', (res) => {
  console.log('Status code:', res.statusCode);
}).on('error', (err) => {
  console.error('Server error:', err.message);
});
