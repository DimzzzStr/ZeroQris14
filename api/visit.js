import { createHmac } from 'node:crypto';

function hash(value, secret) {
  return createHmac('sha256', secret).update(value).digest('hex');
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;
  const secret = process.env.VISITOR_HASH_SECRET;
  if (!redisUrl || !redisToken || !secret) {
    return res.status(503).json({ error: 'Visitor counter is not configured' });
  }

  const deviceId = typeof req.body?.deviceId === 'string' ? req.body.deviceId : '';
  const deviceType = typeof req.body?.deviceType === 'string' ? req.body.deviceType : 'unknown';
  if (deviceId.length < 12 || deviceId.length > 120) {
    return res.status(400).json({ error: 'Invalid device identifier' });
  }

  // Count once per locally stored device/browser ID. No IP is read or stored.
  const deviceKey = `zq14:visitor:device:${hash(deviceId, secret)}`;
  const lua = `
    local seen = redis.call('EXISTS', KEYS[1])
    if seen == 0 then
      redis.call('INCR', KEYS[2])
      redis.call('SET', KEYS[1], ARGV[1])
    end
    return redis.call('GET', KEYS[2])
  `;

  try {
    const response = await fetch(redisUrl.replace(/\/$/, ''), {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${redisToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(['EVAL', lua, '2', deviceKey, 'zq14:visitor:total', deviceType])
    });
    if (!response.ok) throw new Error('Redis request failed');
    const result = await response.json();
    const total = Number(result.result);
    if (!Number.isFinite(total)) throw new Error('Invalid Redis result');
    return res.status(200).json({ total });
  } catch {
    return res.status(502).json({ error: 'Could not update visitor counter' });
  }
}
