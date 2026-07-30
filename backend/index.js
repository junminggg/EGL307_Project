const express = require('express');
const redis = require('redis');
const cors = require('cors');

const app = express();
app.use(cors()); // Crucial: Allows React browser requests to pass through security

// Connect to the Redis container service using its compose name
const client = redis.createClient({
    url: 'redis://redis-server:6379'
});

client.on('error', (err) => console.log('Redis Client Error', err));

(async () => {
    await client.connect();
    const count = await client.get('visits');
    if (!count) await client.set('visits', 0);
    console.log('Connected safely to Redis container.');
})();

// API endpoint that your React App hits
app.get('/api/visits', async (req, res) => {
    const visits = await client.incr('visits');
    res.json({ number: visits });
});

app.listen(5000, () => {
    console.log('Express API bridge listening on port 5000');
});