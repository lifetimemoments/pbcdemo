const express = require('express');
const { createClient } = require('@libsql/client');
const cors = require('cors');
require('dotenv').config({ path: '.env.local' });

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

const client = createClient({
  url: process.env.VITE_TURSO_DB_URL,
  authToken: process.env.VITE_TURSO_DB_AUTH_TOKEN
});

// Test connection
client.execute('SELECT 1 as test')
  .then(() => console.log('✅ Database connected successfully'))
  .catch(err => console.error('❌ Database connection failed:', err.message));

app.get('/.netlify/functions/packages', async (req, res) => {
  try {
    const result = await client.execute('SELECT * FROM packages ORDER BY id');
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching packages:', error);
    res.status(500).json({ error: 'Failed to fetch packages' });
  }
});

app.get('/.netlify/functions/settings', async (req, res) => {
  try {
    const result = await client.execute('SELECT * FROM settings LIMIT 1');
    res.json(result.rows[0] || {});
  } catch (error) {
    console.error('Error fetching settings:', error);
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

// ImageKit auth endpoint
app.get('/.netlify/functions/get-imagekit-auth', (req, res) => {
  const privateKey = process.env.VITE_IMAGEKIT_PRIVATE_KEY;
  if (!privateKey) {
    return res.status(500).json({ error: 'ImageKit credentials not configured' });
  }

  const expire = Math.round(Date.now() / 1000) + 3540;
  const token = require('crypto').randomBytes(16).toString('hex');
  const signature = require('crypto')
    .createHmac('sha1', privateKey)
    .update(`${token}${expire}`)
    .digest('hex');

  res.json({ token, expire, signature });
});

// ImageKit upload proxy
app.post('/.netlify/functions/upload-image', async (req, res) => {
  const publicKey = process.env.VITE_IMAGEKIT_PUBLIC_KEY;
  const privateKey = process.env.VITE_IMAGEKIT_PRIVATE_KEY;
  if (!publicKey || !privateKey) {
    return res.status(500).json({ error: 'ImageKit credentials not configured' });
  }

  try {
    const { fileName, imageUrl, folder = 'bouncy-castles' } = req.body;
    if (!fileName || (!req.body.fileData && !imageUrl)) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const formData = new (require('form-data'))();
    formData.append('file', imageUrl || req.body.fileData);
    formData.append('fileName', fileName);
    formData.append('folder', folder);
    formData.append('useUniqueFileName', 'true');
    formData.append('tags', 'bouncy-castle,cms');

    const response = await fetch('https://upload.imagekit.io/api/v1/files/upload', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${Buffer.from(`${publicKey}:${privateKey}`).toString('base64')}`,
      },
      body: formData
    });

    const result = await response.json();
    res.status(response.status).json(result);
  } catch (err) {
    console.error('Upload proxy error:', err);
    res.status(500).json({ error: 'Upload failed' });
  }
});

// ImageKit delete proxy
app.post('/.netlify/functions/delete-image', async (req, res) => {
  const publicKey = process.env.VITE_IMAGEKIT_PUBLIC_KEY;
  const privateKey = process.env.VITE_IMAGEKIT_PRIVATE_KEY;
  if (!publicKey || !privateKey) {
    return res.status(500).json({ error: 'ImageKit credentials not configured' });
  }

  try {
    const { fileId } = req.body;
    const response = await fetch(`https://api.imagekit.io/v1/files/${fileId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Basic ${Buffer.from(`${publicKey}:${privateKey}`).toString('base64')}`,
      }
    });
    res.status(response.status).json({ success: response.ok });
  } catch (err) {
    console.error('Delete proxy error:', err);
    res.status(500).json({ error: 'Delete failed' });
  }
});

// ImageKit list files proxy
app.get('/.netlify/functions/list-files', async (req, res) => {
  const publicKey = process.env.VITE_IMAGEKIT_PUBLIC_KEY;
  const privateKey = process.env.VITE_IMAGEKIT_PRIVATE_KEY;
  if (!publicKey || !privateKey) {
    return res.status(500).json({ error: 'ImageKit credentials not configured' });
  }

  try {
    const folder = req.query.folder || 'bouncy-castles';
    const response = await fetch(`https://api.imagekit.io/v1/files/list?path=${encodeURIComponent(folder)}`, {
      headers: {
        'Authorization': `Basic ${Buffer.from(`${publicKey}:${privateKey}`).toString('base64')}`,
      }
    });
    const result = await response.json();
    res.status(response.status).json(result);
  } catch (err) {
    console.error('List files proxy error:', err);
    res.status(500).json({ error: 'List failed' });
  }
});

app.listen(PORT, () => {
  console.log(`Proxy server running on http://localhost:${PORT}`);
});
