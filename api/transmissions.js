import { neon } from '@neondatabase/serverless';

function getDb() {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) throw new Error('No database URL configured (set DATABASE_URL or POSTGRES_URL).');
  return neon(url);
}

function checkAuth(req) {
  const pin = process.env.VIEWER_PIN;
  if (!pin) return true; // dev / no-auth mode
  const cookie = req.headers['cookie'] || '';
  const match = cookie.match(/(?:^|;\s*)vs=([^;]+)/);
  const session = match ? decodeURIComponent(match[1]) : null;
  return session === pin;
}

async function ensureTable(sql) {
  await sql`
    CREATE TABLE IF NOT EXISTS transmissions (
      id           SERIAL PRIMARY KEY,
      source_name  TEXT NOT NULL DEFAULT 'pasted',
      uploaded_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      form_type    TEXT,
      vendors      TEXT,
      invoice_count INTEGER,
      total_amt    NUMERIC(14, 4),
      raw_xml      TEXT NOT NULL
    )
  `;
}

export default async function handler(req, res) {
  if (!checkAuth(req)) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const sql = getDb();
    await ensureTable(sql);

    // GET /api/transmissions           → list recent transmissions (no XML)
    // GET /api/transmissions?id=123    → fetch one transmission including XML
    if (req.method === 'GET') {
      const id = req.query?.id;
      if (id) {
        const rows = await sql`
          SELECT id, source_name, uploaded_at, raw_xml
          FROM transmissions WHERE id = ${Number(id)}
        `;
        if (!rows.length) return res.status(404).json({ error: 'Not found' });
        return res.status(200).json(rows[0]);
      }
      const rows = await sql`
        SELECT id, source_name, uploaded_at, form_type, vendors, invoice_count, total_amt
        FROM transmissions
        ORDER BY uploaded_at DESC
        LIMIT 100
      `;
      return res.status(200).json(rows);
    }

    // POST /api/transmissions  → save a new transmission
    if (req.method === 'POST') {
      const { sourceName, formType, vendors, invoiceCount, totalAmt, rawXml } = req.body || {};
      if (!rawXml) return res.status(400).json({ error: 'rawXml is required' });
      const rows = await sql`
        INSERT INTO transmissions (source_name, form_type, vendors, invoice_count, total_amt, raw_xml)
        VALUES (
          ${sourceName || 'pasted'},
          ${formType || null},
          ${vendors || null},
          ${invoiceCount || 0},
          ${totalAmt || 0},
          ${rawXml}
        )
        RETURNING id, uploaded_at
      `;
      return res.status(201).json(rows[0]);
    }

    // DELETE /api/transmissions?id=123 → remove one transmission
    if (req.method === 'DELETE') {
      const id = req.query?.id;
      if (!id) return res.status(400).json({ error: 'id is required' });
      await sql`DELETE FROM transmissions WHERE id = ${Number(id)}`;
      return res.status(200).json({ ok: true });
    }

    return res.status(405).end();
  } catch (err) {
    console.error('transmissions error:', err);
    return res.status(500).json({ error: err.message });
  }
}
