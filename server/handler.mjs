import { receive, allowed } from './leads.mjs'

export function handler(db, origin, queue, trustProxy) {
  return async (req, res) => {
    const reply = code => {
      res.writeHead(code, { 'Content-Type':'application/json', 'Cache-Control':'no-store' })
      res.end(JSON.stringify({ stored: code === 201 || code === 200 }))
    }
    if (req.method === 'GET' && req.url === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' })
      return res.end('{"ok":true}')
    }
    if (req.url !== '/leads' || req.headers.origin !== origin) return reply(403)
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Access-Control-Allow-Methods', 'POST')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
    if (req.method === 'OPTIONS') return reply(204)
    if (req.method !== 'POST') return reply(405)
    if (req.headers['content-type']?.split(';')[0] !== 'application/json') return reply(415)
    try {
      const ip = trustProxy === 'render'
        ? req.headers['x-forwarded-for']?.split(',').at(-1)?.trim()
        : trustProxy ? req.headers['x-real-ip'] : req.socket.remoteAddress
      if (!await allowed(db, ip || '')) return reply(429)
      const chunks = []
      let size = 0
      for await (const chunk of req) {
        size += chunk.length
        if (size > 24576) return reply(413)
        chunks.push(chunk)
      }
      let body
      try { body = JSON.parse(Buffer.concat(chunks).toString()) } catch { return reply(400) }
      reply(await receive(db, body, queue))
    } catch { reply(503) }
  }
}
