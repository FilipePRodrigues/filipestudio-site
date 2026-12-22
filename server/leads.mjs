import { DatabaseSync } from 'node:sqlite'
import { randomUUID, createHash } from 'node:crypto'
import { isIP } from 'node:net'

const limits = { name: 100, whatsapp: 20, email: 254, company: 120, budget: 80,
  message: 3000, projectType: 32, landingPage: 200, utm_source: 100, utm_medium: 100,
  utm_campaign: 100, utm_term: 100, utm_content: 100 }

function parse(input) {
  if (!input || input.website || typeof input.requestId !== 'string' ||
      !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(input.requestId)) return
  const data = {}
  for (const [key, max] of Object.entries(limits)) {
    const value = input[key] ?? ''
    if (typeof value !== 'string' || value.length > max || value.includes('\0')) return
    data[key] = value.trim()
  }
  if (!/^[0-9 ()+-]+$/.test(data.whatsapp)) return
  data.whatsapp = data.whatsapp.replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '')
  if (!/^[1-9]\d[2-9]\d{7,8}$/.test(data.whatsapp) || /^(\d)\1+$/.test(data.whatsapp) ||
      data.name.length < 2 || data.message.length < 10 ||
      (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) ||
      !['site-institucional','landing-page','redesign','manutencao','outro'].includes(data.projectType)) return
  data.landingPage = data.landingPage.split(/[?#]/)[0]
  return data
}

export function openStore(file) {
  const db = new DatabaseSync(file)
  db.exec(`PRAGMA journal_mode=WAL;
    PRAGMA busy_timeout=3000;
    CREATE TABLE IF NOT EXISTS leads (
      id TEXT PRIMARY KEY, request_id TEXT UNIQUE NOT NULL, payload TEXT NOT NULL,
      origin TEXT DEFAULT 'site', status TEXT DEFAULT 'NOVO', created_at INTEGER, updated_at INTEGER,
      delivery TEXT, attempts INTEGER DEFAULT 0, due INTEGER
    );
    CREATE INDEX IF NOT EXISTS pending ON leads(delivery,due);
    CREATE TABLE IF NOT EXISTS limits (ip TEXT PRIMARY KEY, expires INTEGER, hits INTEGER);`)
  return db
}

export function receive(db, input, queue, now = Date.now()) {
  const data = parse(input)
  if (!data) return 422
  const payload = JSON.stringify(data)
  if (db.query) return import('./postgres.mjs').then(pg =>
    pg.insert(db, randomUUID(), input.requestId, payload, now, queue ? 'pending' : 'off'))
  const inserted = db.prepare(`INSERT INTO leads(id,request_id,payload,created_at,updated_at,delivery,due)
    VALUES(?,?,?,?,?,?,?) ON CONFLICT(request_id) DO NOTHING`)
    .run(randomUUID(), input.requestId, payload, now, now, queue ? 'pending' : 'off', now)
  if (inserted.changes) return 201
  return db.prepare('SELECT payload FROM leads WHERE request_id=?').get(input.requestId).payload === payload ? 200 : 409
}

export function allowed(db, ip, now = Date.now()) {
  if (!isIP(ip)) return false
  const key = createHash('sha256').update(ip).digest('hex')
  if (db.query) return import('./postgres.mjs').then(pg => pg.limit(db, key, now))
  db.prepare('DELETE FROM limits WHERE expires <= ?').run(now)
  return db.prepare(`INSERT INTO limits VALUES(?,?,1) ON CONFLICT(ip)
    DO UPDATE SET hits=hits+1 RETURNING hits`).get(key, now + 600000).hits <= 5
}

// A reserva expira se o processo cair enquanto o n8n responde.
export async function deliver(db, url, token, send = fetch, now = Date.now()) {
  const lead = db.query ? await (await import('./postgres.mjs')).claim(db, now) : db.prepare(`UPDATE leads SET due=?, attempts=attempts+1 WHERE id=(
    SELECT id FROM leads WHERE delivery='pending' AND due<=? ORDER BY due LIMIT 1
  ) RETURNING id,payload,attempts,created_at`).get(now+60000, now)
  if (!lead) return
  let status = 'sent'
  try {
    const response = await send(url, { method: 'POST', redirect: 'error', signal: AbortSignal.timeout(8000),
      headers: { Authorization: 'Bearer ' + token, 'Idempotency-Key': lead.id, 'Content-Type':'application/json' },
      body: JSON.stringify({ id: lead.id, createdAt: Number(lead.created_at), origin: 'site', ...(db.query ? lead.payload : JSON.parse(lead.payload)) }) })
    if (!response.ok) throw new Error()
  } catch {
    status = lead.attempts >= 5 ? 'failed' : 'pending'
    console.warn('Entrega n8n indisponível. Tentativa', lead.attempts)
  }
  const due = now + 60000 * 2 ** Math.min(lead.attempts-1,4)
  if (db.query) {
    await db.query('UPDATE studio_leads SET delivery=$1,due=$2 WHERE id=$3 AND attempts=$4',
      [status,due,lead.id,lead.attempts])
    return
  }
  db.prepare('UPDATE leads SET delivery=?,due=? WHERE id=? AND attempts=?')
    .run(status, due, lead.id, lead.attempts)
}
