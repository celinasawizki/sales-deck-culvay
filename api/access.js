import { put } from '@vercel/blob';

const EMAIL = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/;

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  const chunks = [];
  for await (const c of req) chunks.push(c);
  return Object.fromEntries(new URLSearchParams(Buffer.concat(chunks).toString()));
}

export default async function handler(req, res) {
  if (req.method !== 'POST') { res.statusCode = 405; return res.end(); }
  const body = await readBody(req);
  const email = String(body.email || '').trim().toLowerCase().slice(0, 200);
  if (!EMAIL.test(email)) {
    res.statusCode = 303; res.setHeader('Location', '/gate.html?invalid=1'); return res.end();
  }
  const at = new Date().toISOString();
  const record = { email, at, userAgent: req.headers['user-agent'] || '', referrer: req.headers['referer'] || '' };
  try {
    await put(`emails/${at.replace(/[:.]/g, '-')}-${email.replace(/[^a-z0-9@._-]/g, '_')}.json`,
      JSON.stringify(record, null, 2), { access: 'private', contentType: 'application/json', addRandomSuffix: true });
  } catch (err) {
    console.error('blob write failed', err);
  }
  console.log('deck access', email);
  res.statusCode = 303;
  res.setHeader('Set-Cookie', 'culvay_access=1; Path=/; Max-Age=7776000; Secure; HttpOnly; SameSite=Lax');
  res.setHeader('Location', '/');
  res.end();
}
