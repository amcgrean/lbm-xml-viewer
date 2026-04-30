export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).end();
  }

  const expected = process.env.VIEWER_PIN;
  if (!expected) {
    return res.status(500).json({ error: 'VIEWER_PIN is not configured on the server.' });
  }

  const { pin } = req.body || {};
  if (String(pin).trim() === String(expected).trim()) {
    const maxAge = 60 * 60 * 24 * 7; // 7 days
    res.setHeader(
      'Set-Cookie',
      `vs=${encodeURIComponent(expected)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}`
    );
    return res.status(200).json({ ok: true });
  }

  return res.status(401).json({ ok: false });
}
