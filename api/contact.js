import { validateContact, contactSubject } from '../js/contact-fields.js';

// This limiter is scoped to a warm Vercel function instance.
const attempts = new Map();
const windowMs = 10 * 60_000;
const maxAttempts = 5;

export default async function contact(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ message: 'Use POST to send a message.' });
  }
  if (!req.headers['content-type']?.startsWith('application/json')) {
    return res.status(415).json({ message: 'Send the contact form as JSON.' });
  }
  const serialized = typeof req.body === 'string' ? req.body : JSON.stringify(req.body ?? null);
  if (Buffer.byteLength(serialized) > 8192) return res.status(413).json({ message: 'Your message is too long.' });
  let body;
  try { body = JSON.parse(serialized); } catch { return res.status(400).json({ message: 'The form data could not be read.' }); }
  if (typeof body?.website === 'string' && body.website.trim()) {
    return res.status(400).json({ message: 'This submission could not be accepted.' });
  }
  const { data, errors } = validateContact(body);
  if (Object.keys(errors).length) return res.status(422).json({ errors, message: 'Check the highlighted fields and try again.' });

  const { RESEND_API_KEY: key, CONTACT_RECIPIENT_EMAIL: to, CONTACT_FROM_EMAIL: from } = process.env;
  if (!key) return res.status(200).json({ delivery: 'mailto' });
  if (!to || !from) return res.status(503).json({ message: 'Email delivery is temporarily unavailable. Try again later.' });

  const now = Date.now();
  for (const [address, entry] of attempts) if (entry.until <= now) attempts.delete(address);
  const ip = String(req.headers['x-vercel-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
  const entry = attempts.get(ip) ?? { count: 0, until: now + windowMs };
  if (entry.count >= maxAttempts || (attempts.size >= 2048 && !attempts.has(ip))) {
    res.setHeader('Retry-After', String(Math.ceil((entry.until - now) / 1000)));
    return res.status(429).json({ message: 'Too many messages. Wait a few minutes and try again.' });
  }
  entry.count++;
  attempts.set(ip, entry);

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      signal: AbortSignal.timeout(10000),
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from, to: [to], reply_to: data.email,
        subject: contactSubject(data.project, data.topic),
        text: ['Name: ' + data.name, 'Email: ' + data.email, 'Topic: ' + data.topic, '', data.message].join('\n')
      })
    });
    if (!response.ok) throw new Error('Email rejected');
    return res.status(200).json({ sent: true });
  } catch {
    return res.status(502).json({ message: 'Your message could not be sent. Try again.' });
  }
}
