const express = require('express');
const redis = require('redis');
const cors = require('cors');

const app = express();
app.use(cors());

// Initialize Redis client
const redisClient = redis.createClient({
  url: 'redis://redis-server:6379'
});

redisClient.on('error', (err) => console.log('Redis Client Error', err));

(async () => {
  await redisClient.connect();
  const count = await redisClient.get('visits');
  if (!count) await redisClient.set('visits', 0);
  console.log('Connected safely to Redis container.');
})();

// GET route for visit count
app.get('/api/visits', async (req, res) => {
  try {
    const visits = await redisClient.get('visits');
    const newCount = parseInt(visits || '0') + 1;
    await redisClient.set('visits', newCount);
    // Matching 'number' property so your React frontend reads it correctly!
    res.status(200).json({ number: newCount });
  } catch (err) {
    console.error('Redis error:', err);
    res.status(500).json({ error: 'Unable to connect to database' });
  }
});

// POST route to reset counter
app.post('/api/visits/reset', async (req, res) => {
  try {
    await redisClient.set('visits', 0);
    res.status(200).json({ message: 'Counter reset successfully', number: 0 });
  } catch (err) {
    console.error('Reset error:', err);
    res.status(500).json({ error: 'Failed to reset counter' });
  }
});

app.listen(5000, () => {
  console.log('Express API bridge listening on port 5000');
});