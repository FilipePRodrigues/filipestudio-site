import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { mkdtempSync, rmSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { runInNewContext } from 'node:vm'
import { handler } from '../server/handler.mjs'
import { openStore, deliver, allowed, receive } from '../server/leads.mjs'

const input = { requestId: randomUUID(), name:'Teste', whatsapp:'(31) 99999-0000',
  projectType:'outro', message:'Contato fictício', utm_source:'teste' }
const origin = 'https://teste.invalid'
async function post(db, data, site = origin) {
  const req = { url:'/leads', method:'POST', socket:{remoteAddress:'127.0.0.1'},
    headers:{ origin:site, 'content-type':'application/json' },
    async *[Symbol.asyncIterator]() { yield Buffer.from(JSON.stringify(data)) } }
  const res = { setHeader(){}, writeHead(code){this.code=code}, end(body){this.body=body} }
  await handler(db, origin, true, false)(req,res)
  return [res.code,JSON.parse(res.body)]
}

test('POST persiste após reinício, sem devolver dados nem duplicar no reenvio', async () => {
  const dir = mkdtempSync(join(tmpdir(),'studio-test-'))
  const file = join(dir,'test.sqlite')
  let db = openStore(file)
  try {
    assert.deepEqual(await post(db,input), [201,{stored:true}])
    db.close()
    db = openStore(file)
    assert.deepEqual(await post(db,input), [200,{stored:true}])
    assert.equal((await post(db,{...input,name:'Outro'}))[0],409)
    const rows = db.prepare('SELECT * FROM leads').all()
    assert.equal(rows.length,1)
    assert.equal(rows[0].status,'NOVO')
    assert.equal(JSON.parse(rows[0].payload).whatsapp,'31999990000')
  } finally { db.close(); rmSync(dir,{recursive:true}) }
})

test('bloqueia origem errada, spam, corpo excessivo e dados inválidos',async () => {
  const db = openStore(':memory:')
  assert.equal((await post(db,input,'https://outro.invalid'))[0],403)
  assert.equal((await post(db,{...input,message:'a'.repeat(25000)}))[0],413)
  for (const patch of [{whatsapp:'123'},{email:'@'},{website:'spam'},{projectType:'x'}]) {
    assert.equal((await post(db,{...input,...patch}))[0],422)
  }
  assert.equal((await post(db,input))[0],429)
  assert.equal(allowed(db,'127.0.0.1',Date.now()+601000),true)
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM leads').get().n,0)
  db.close()
  assert.deepEqual(await post(db,input),[503,{stored:false}])
})

test('n8n simulado usa autenticação e o mesmo ID após falha, respeita espera e encerra após sucesso',async () => {
  const db = openStore(':memory:')
  receive(db,input,true,0)
  const calls = []
  const run = now => deliver(db,'https://teste.invalid','fake',async (_,options) => {
    calls.push(options)
    return {ok:calls.length>1}
  },now)
  for (const now of [0,1000,60000,999999]) await run(now)
  assert.equal(calls.length,2)
  for (const call of calls) {
    assert.equal(call.headers.Authorization,'Bearer fake')
    assert.equal(call.headers['Idempotency-Key'],JSON.parse(calls[0].body).id)
  }
  assert.equal(db.prepare('SELECT delivery FROM leads').get().delivery,'sent')
  db.close()
})

test('GA só carrega com permissão e descarta campos extras',() => {
  for (const choice of ['yes','no']) {
    const window = {}
    const events = {}
    const root = {window, navigator:{},localStorage:{getItem:()=>choice},
      document:{currentScript:{dataset:{measurement:'G-TEST'}},head:{append(){}},
        createElement:()=>({}),addEventListener(){},querySelectorAll:()=>[],getElementById(){}},
      location:{origin,pathname:'/'}, IntersectionObserver:class {}, MutationObserver:class {observe(){}}}
    window.addEventListener = (key,fn)=>{events[key]=fn}
    runInNewContext(readFileSync('public/gtag-init.js','utf8'),root)
    if (choice==='no') assert.equal(window.dataLayer,undefined)
    else {
      events['studio-event']({detail:'generate_lead', ...input})
      assert.equal(window.dataLayer.filter(item=>item[1]==='generate_lead').length,1)
      assert.ok(!JSON.stringify(window.dataLayer).includes(input.message))
    }
  }
})
