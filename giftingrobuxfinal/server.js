const express = require('express');
const axios   = require('axios');
const app     = express();

app.use(express.json());
app.use(express.static(__dirname));

// Image proxy — fetches rbxcdn.com avatar images and pipes them to the browser.
// Avoids CORS block when <img> tries to load CDN URLs directly.
// Usage: GET /img-proxy?url=https://tr.rbxcdn.com/...
app.get('/img-proxy', async (req, res) => {
  const url = req.query.url;
  if (!url || !url.includes('rbxcdn.com')) return res.status(400).end();
  try {
    const r = await axios.get(url, { responseType: 'arraybuffer' });
    res.set('Content-Type', r.headers['content-type'] || 'image/png');
    res.set('Cache-Control', 'public, max-age=3600');
    res.send(r.data);
  } catch (e) {
    res.status(500).end();
  }
});

// GET proxy — thumbnails.roblox.com & other GET endpoints
app.get('/roblox/*', async (req, res) => {
  const qs     = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
  const target = 'https://' + req.path.replace('/roblox/', '') + qs;
  try {
    const r = await axios.get(target, { headers: { 'Accept': 'application/json' } });
    res.json(r.data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// POST proxy — needed for /v1/usernames/users (exact username lookup)
app.post('/roblox/*', async (req, res) => {
  const target = 'https://' + req.path.replace('/roblox/', '');
  try {
    const r = await axios.post(target, req.body, {
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }
    });
    res.json(r.data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.listen(3000, () => console.log('✅ GiftingRobuxFinal running at http://localhost:3000'));