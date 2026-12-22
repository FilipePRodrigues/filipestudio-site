import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { PGlite } from '@electric-sql/pglite'
import { initialize } from './postgres.mjs'
import { receive, deliver, allowed } from './leads.mjs'
import { handler } from './handler.mjs'

test('PostgreSQL local: criação repetível, envio, idempotência, limites e fila', async t => {
  const db = new PGlite()
  t.after(() => db.close())
  await initialize(db)
  await initialize(db)
  const lead = { requestId:randomUUID(), name:'Teste', whatsapp:'31999990000',
    projectType:'outro', message:'Dados fictícios', utm_source:'campanha' }
  const req = { url:'/leads', method:'POST', headers:{ 'x-forwarded-for':'x, 192.0.2.1',
    origin:'https://example.invalid', 'content-type':'application/json' },
    async *[Symbol.asyncIterator]() { yield Buffer.from(JSON.stringify(lead)) } }
  const res = {setHeader(){},writeHead(n){this.status=n},end(){}}
  await handler(db, req.headers.origin, true, 'render')(req,res)
  assert.equal(res.status,201)
  assert.equal(await receive(db,lead,true),200)
  assert.equal(await receive(db,{...lead,name:'Outra'},true),409)
  assert.equal(await receive(db,{...lead,requestId:'-'.repeat(36)},true),422)
  for (let i=0;i<5;i++) assert.equal(await allowed(db,'192.0.2.1'),i<4)
  const now = Date.now()
  assert.equal(await allowed(db,'192.0.2.1',now+601000),true)
  const calls = []
  for (const delay of [0,1000,60000,600001]) await deliver(db,'https://example.invalid','teste',async (_,opts)=>{
    calls.push(JSON.parse(opts.body))
    return {ok:calls.length>1}
  },now+delay)
  assert.equal(calls.length,2)
  assert.equal(calls[0].id,calls[1].id)
  assert.equal(calls[0].utm_source,'campanha')
  const {rows} = await db.query('SELECT status,delivery,attempts FROM studio_leads')
  assert.deepEqual(rows,[{status:'NOVO',delivery:'sent',attempts:2}])
})
