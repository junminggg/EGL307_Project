const http = require('http');

function getVisits(callback) {
  http.get('http://backend:5000/api/visits', (res) => {
    let data = '';

    res.on('data', chunk => {
      data += chunk;
    });

    res.on('end', () => {
      const visits = JSON.parse(data).number;
      callback(visits);
    });
  });
}

getVisits((first) => {
  getVisits((second) => {

    if (second === first + 1) {
      console.log("PASS: Backend and Redis are working.");
      console.log(`Visit count increased from ${first} to ${second}`);
      process.exit(0);
    } else {
      console.log("FAIL: Visit counter did not increase.");
      process.exit(1);
    }

  });
});