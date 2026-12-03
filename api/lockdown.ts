import fs from 'fs';
import path from 'path';

const TRUSTED_ADMIN_EMAILS = ['litona644@gmail.com', 'admin@abedfurniture.com'];

function getFirebaseApiKey(): string {
  if (process.env.FIREBASE_WEB_API_KEY) return process.env.FIREBASE_WEB_API_KEY;
  if (process.env.VITE_FIREBASE_API_KEY) return process.env.VITE_FIREBASE_API_KEY;
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(configPath)) {
      const parsed = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
      if (parsed?.apiKey) return String(parsed.apiKey);
    }
  } catch {
    // ignore
  }
  return '';
}

export default async function handler(req: any, res: any) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');

  const now = Date.now();

  if (req.method === 'GET') {
    return res.json({
      status: 'ok',
      serverTime: now,
      note: 'Firestore site_settings/current is the persistent real-time source of truth'
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const authHeader = req.headers?.authorization || '';
  const match = typeof authHeader === 'string' ? authHeader.match(/^Bearer\s+(.+)$/i) : null;
  const idToken = match?.[1]?.trim();

  if (!idToken) {
    return res.status(401).json({ error: 'Unauthorized: Missing Bearer token' });
  }

  const apiKey = getFirebaseApiKey();
  if (!apiKey) {
    return res.status(500).json({ error: 'Firebase API configuration missing' });
  }

  try {
    const verifyRes = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken })
    });

    if (!verifyRes.ok) {
      return res.status(401).json({ error: 'Unauthorized: Invalid or expired token' });
    }

    const data = await verifyRes.json() as { users?: Array<{ email?: string }> };
    const email = (data?.users?.[0]?.email || '').toLowerCase();

    if (!email || !TRUSTED_ADMIN_EMAILS.includes(email)) {
      return res.status(403).json({ error: 'Forbidden: Account is not an authorized admin' });
    }

    return res.status(200).json({ success: true, verifiedBy: email, timestamp: now });
  } catch {
    return res.status(502).json({ error: 'Token verification failed' });
  }
}
