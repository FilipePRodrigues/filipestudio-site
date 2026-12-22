import { handler } from './handler.mjs'
import { createServer } from 'node:http'
import { isAbsolute } from 'node:path'
import { openStore, deliver } from './leads.mjs'

const { SITE_ORIGIN: origin, LEADS_DB: file, N8N_URL: url, N8N_TOKEN: token,
  DATABASE_URL, TRUST_PROXY, RENDER } = process.env
const hosted = RENDER === 'true'
if (!origin || new URL(origin).origin !== origin || (hosted && !origin.startsWith('https://'))) {
  throw Error('Configure SITE_ORIGIN')
}
if (!DATABASE_URL && (hosted || !file || !isAbsolute(file))) throw Error('Configure DATABASE_URL ou banco local')
if (!!url !== !!token || (url && new URL(url).protocol !== 'https:')) throw Error('Verifique a configuração do n8n')
process.umask(0o077)
const db = DATABASE_URL ? await (await import('./postgres.mjs')).connect(DATABASE_URL) : openStore(file)
// Sem consultas periódicas ao Neon quando a fila está vazia.
let timer
let closing = false
function wake() {
  if (!url || closing) return
  clearTimeout(timer)
  timer = setTimeout(drain, 100)
}
async function drain() {
  try {
    await deliver(db, url, token)
    const row = DATABASE_URL
      ? (await db.query("SELECT min(due) AS due FROM studio_leads WHERE delivery='pending'")).rows[0]
      : db.prepare("SELECT min(due) AS due FROM leads WHERE delivery='pending'").get()
    if (row.due != null && !closing) {
      clearTimeout(timer)
      timer = setTimeout(drain, Math.max(500, Number(row.due) - Date.now()))
    }
  } catch {
    console.error('Fila indisponível')
    if (!closing) timer = setTimeout(drain, 30000)
  }
}
const handle = handler(db, origin, Boolean(url), hosted ? 'render' : TRUST_PROXY === '1')
const server = createServer((req,res) => {
  res.once('finish', () => { if (res.statusCode === 201) wake() })
  return handle(req,res)
})
wake()
server.listen(Number(process.env.PORT || 8787), hosted ? '0.0.0.0' : '127.0.0.1')
process.once('SIGTERM', () => {
  closing = true
  clearTimeout(timer)
  server.close(() => DATABASE_URL ? db.end() : db.close())
})
