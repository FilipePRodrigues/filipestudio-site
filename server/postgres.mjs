import { readFile } from 'node:fs/promises'
import { Pool } from 'pg'

export async function initialize(db) {
  const sql = await readFile(new URL('./schema.sql', import.meta.url), 'utf8')
  if (db.exec) await db.exec(sql)
  else await db.query(sql)
}

export async function connect(connectionString) {
  const url = new URL(connectionString)
  if (!['postgres:', 'postgresql:'].includes(url.protocol) || !url.hostname || !url.password) {
    throw Error('DATABASE_URL inválida')
  }
  // Não permitir que parâmetros da URL substituam a validação do certificado.
  const pool = new Pool({
    host: url.hostname, port: Number(url.port || 5432),
    user: decodeURIComponent(url.username), password: decodeURIComponent(url.password),
    database: decodeURIComponent(url.pathname.slice(1)),
    ssl: { rejectUnauthorized: true }, enableChannelBinding: true,
    max: 4, connectionTimeoutMillis: 5000, idleTimeoutMillis: 30000, query_timeout: 8000,
  })
  pool.on('error', () => console.error('Conexão PostgreSQL indisponível'))
  try {
    await initialize(pool)
    return pool
  } catch {
    await pool.end()
    throw Error('Falha ao preparar banco de leads')
  }
}

export async function insert(db, id, requestId, payload, now, delivery) {
  const result = await db.query(`INSERT INTO studio_leads
    (id,request_id,payload,created_at,updated_at,delivery,due)
    VALUES($1,$2,$3,$4,$4,$5,$4) ON CONFLICT(request_id) DO NOTHING RETURNING id`,
    [id, requestId, payload, now, delivery])
  if (result.rows.length) return 201
  const found = await db.query('SELECT payload = $1::jsonb AS same FROM studio_leads WHERE request_id=$2',
    [payload, requestId])
  return found.rows[0]?.same ? 200 : 409
}

export async function limit(db, key, now) {
  await db.query('DELETE FROM studio_limits WHERE expires <= $1', [now])
  const result = await db.query(`INSERT INTO studio_limits VALUES($1,$2,1)
    ON CONFLICT(ip) DO UPDATE SET hits=studio_limits.hits+1 RETURNING hits`, [key,now+600000])
  return result.rows[0].hits <= 5
}

export async function claim(db, now) {
  const result = await db.query(`UPDATE studio_leads SET due=$1, attempts=attempts+1
    WHERE id=(SELECT id FROM studio_leads WHERE delivery='pending' AND due<=$2
      ORDER BY due LIMIT 1 FOR UPDATE SKIP LOCKED)
    RETURNING id,payload,attempts,created_at`,[now+60000, now])
  return result.rows[0]
}
