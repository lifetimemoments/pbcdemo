import { createHmac } from 'crypto';

export async function handler() {
  const privateKey = process.env.VITE_IMAGEKIT_PRIVATE_KEY;
  if (!privateKey) {
    return {
      statusCode: 500,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      },
      body: JSON.stringify({ error: 'ImageKit credentials not configured' })
    };
  }

  const expire = Math.round(Date.now() / 1000) + 3540;
  const token = Array.from({ length: 32 }, () =>
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 62)]
  ).join('');

  const signature = createHmac('sha1', privateKey)
    .update(`${token}${expire}`)
    .digest('hex');

  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*'
    },
    body: JSON.stringify({ token, expire, signature })
  };
}
