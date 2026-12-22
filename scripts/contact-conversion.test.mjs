import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { createContext, runInContext } from 'node:vm'
import { build } from 'vite'
import { handler } from '../server/handler.mjs'
import { openStore } from '../server/leads.mjs'

const workflow = readFileSync('.github/workflows/deploy-pages.yml', 'utf8')
const api = workflow.match(/VITE_LEAD_API_ORIGIN: .*?'(https:[^']+)'/)?.[1]
const origin = 'https://filipeprodrigues.github.io'
const payload = { requestId:randomUUID(), name:'Pessoa fictícia', whatsapp:'31999990000',
  projectType:'outro', message:'Detalhes privados', email:'teste@example.invalid' }

// Compila o cliente real e encaminha o POST ao handler sem abrir portas ou acessar a rede.
test('formulário → API → banco → GA4 com confirmação, repetição e conflito', async t => {
  assert.equal(api, 'https://filipestudio-leads.onrender.com')
  const bundle = await build({
    configFile:false, logLevel:'error',
    define:{ 'import.meta.env.VITE_LEAD_API_ORIGIN':JSON.stringify(api) },
    build:{ write:false, minify:false, lib:{entry:'src/lib/leads.ts', name:'client', formats:['iife']} },
  })
  const db = openStore(':memory:')
  t.after(() => db.close())
  const handle = handler(db,origin,false,false)
  const statuses = []
  const window = new EventTarget()
  const context = createContext({
    window, CustomEvent, URLSearchParams, AbortSignal, navigator:{},
    location:new URL(origin+'/filipestudio-site/?utm_source=mock&email=private#contato'),
    localStorage:{getItem:()=> 'yes'},
    document:{ currentScript:{dataset:{measurement:'G-TEST'}},head:{append(){}},
      createElement:()=>({}), addEventListener(){}, querySelectorAll:()=>[],getElementById(){} },
    IntersectionObserver:class {}, MutationObserver:class {observe(){}},
    fetch: async (url,opts) => {
      assert.equal(url,api+'/leads')
      assert.equal(opts.referrerPolicy,'no-referrer')
      const req = {url:'/leads',method:opts.method,headers:{origin,'content-type':opts.headers['Content-Type']},
        socket:{remoteAddress:'127.0.0.1'}, async *[Symbol.asyncIterator]() { yield Buffer.from(opts.body) }}
      const res = {setHeader(){},writeHead(status){this.status=status},end(body){this.body=body}}
      await handle(req,res)
      statuses.push(res.status)
      return new Response(res.body,{status:res.status})
    },
  })
  runInContext(readFileSync('public/gtag-init.js','utf8'),context)
  runInContext((Array.isArray(bundle) ? bundle[0] : bundle).output[0].code,context)
  const conversions = () => window.dataLayer.filter(row=>row[1]==='generate_lead').length
  await assert.rejects(context.client.saveLead({...payload,name:''}), /Sem confirmação/)
  assert.equal(conversions(),0)
  await context.client.saveLead(payload)
  assert.equal(conversions(),1)
  await context.client.saveLead(payload)
  await assert.rejects(context.client.saveLead({...payload,name:'Outro'}), /Sem confirmação/)
  assert.deepEqual(statuses,[422,201,200,409])
  assert.equal(conversions(),1)
  const rows=db.prepare('SELECT payload,delivery FROM leads').all()
  assert.equal(rows.length,1)
  assert.equal(rows[0].delivery,'off')
  assert.equal(JSON.parse(rows[0].payload).utm_source,'mock')
  assert.doesNotMatch(JSON.stringify(window.dataLayer),/Pessoa fictícia|31999990000|Detalhes privados|teste@example|email=private/)
})

test('GA4 respeita recusa, DNT e GPC, mede cliques e não repete visualizações', () => {
  for (const privacy of [{doNotTrack:'1'},{globalPrivacyControl:true},{refused:true},{}]) {
    const window = new EventTarget()
    let observe, click, scripts = 0
    let consent = privacy.refused ? 'no' : 'yes'
    const nodes = [
      {id:'planos'}, ...['landing-pages','preco-absurdo','essencial','private','essencial'].map(interest=>({dataset:{interest}})),
    ]
    const context = createContext({
      window, navigator:privacy, localStorage:{getItem:()=>consent},
      location:new URL(origin+'/filipestudio-site/projetos/filipe-studio/?email=private'),
      document:{currentScript:{dataset:{measurement:'G-TEST'}},head:{append(){scripts++}},
        createElement:()=>({}),addEventListener(_,listener){click=listener},
        querySelectorAll:()=>nodes,getElementById(){}},
      IntersectionObserver:class {constructor(fn){observe=fn} observe(){} unobserve(){}},
      MutationObserver:class {observe(){}},
    })
    runInContext(readFileSync('public/gtag-init.js','utf8'), context)
    if (Object.keys(privacy).length) {
      assert.equal(scripts,0)
      assert.equal(window.dataLayer,undefined)
      continue
    }
    assert.equal(scripts,1)
    const entries = nodes.map(target=>({target,isIntersecting:true}))
    observe(entries)
    observe(entries)
    for (const link of [{hostname:'wa.me'}, {protocol:'mailto:'}, {matches:()=>true}]) {
      click({target:{closest:()=>({...link,href:'private'})}})
    }
    for (const detail of ['form_start','form_validation_error','lead_attempt','form_delivery_error','unexpected']) {
      window.dispatchEvent(new CustomEvent('studio-event',{detail}))
    }
    consent='no'
    window.dispatchEvent(new CustomEvent('studio-event',{detail:'generate_lead'}))
    assert.deepEqual(window.dataLayer.filter(row=>row[0]==='event').map(row=>row[1]).join(','),
      'page_view,view_case_study,view_pricing,view_service,view_project,view_plan,click_whatsapp,click_email,click_cta,form_start,form_error,lead_attempt,form_error')
    assert.deepEqual(Array.from(window.dataLayer).filter(row=>row[1]==='form_error').map(row=>row[2].error_stage),
      ['validation','delivery'])
    consent='yes'
    const closest = () => ({dataset:{interest:'essencial'}})
    click({target:{closest:()=>({closest,hash:'#contato',dataset:{ctaSource:'pricing'}})}})
    assert.equal(window.dataLayer.at(-1)[2].interest_id,'essencial')
    click({target:{closest:()=>({matches:()=>false,dataset:{interestTarget:'preco-absurdo'}})}})
    assert.equal(window.dataLayer.at(-1)[1],'click_interest')
    assert.equal(window.dataLayer.at(-1)[2].interest_type,'project')
    for (const [ctaSource,hash,hostname] of [
      ['nav_mobile','#contato',''], ['hero','#portfolio',''], ['floating','','wa.me'], ['private','','wa.me'],
    ]) {
      click({target:{closest:()=>({dataset:{ctaSource},hash,hostname,matches:()=>true})}})
    }
    window.dispatchEvent(new CustomEvent('studio-event',{detail:'form_whatsapp'}))
    assert.deepEqual(Array.from(window.dataLayer.slice(-5)).map(row=>[row[1],row[2].cta_source,row[2].cta_action]), [
      ['click_cta','nav_mobile','quote'], ['click_cta','hero','portfolio'],
      ['click_whatsapp','floating','whatsapp'], ['click_whatsapp','other','whatsapp'],
      ['click_whatsapp','form_submit','whatsapp'],
    ])
    assert.doesNotMatch(JSON.stringify(window.dataLayer),/private/)
  }
})

test('campanha acompanha a navegação, expira e respeita a desativação', async () => {
  const bundle = await build({
    configFile:false, logLevel:'error',
    build:{write:false, lib:{entry:'src/lib/attribution.ts', name:'source', formats:['iife']}},
  })
  let now = 1, saved = '', consent = 'yes'
  const context = createContext({
    URLSearchParams, navigator:{}, Date:{now:()=>now},
    localStorage:{getItem:()=>consent},
    sessionStorage:{getItem:()=>saved, setItem:(_,value)=>{saved=value}, removeItem:()=>{saved=''}},
  })
  runInContext((Array.isArray(bundle) ? bundle[0] : bundle).output[0].code, context)
  const visit = path => {
    context.location = new URL(path,origin)
    return context.source.captureCampaign()
  }
  visit('/servicos/?utm_source=instagram&utm_campaign=teste&utm_medium=social&email=private')
  const home = visit('/#contato')
  assert.equal(home.landingPage,'/servicos/')
  assert.equal(home.utm_source,'instagram')
  assert.equal(home.utm_campaign,'teste')
  assert.doesNotMatch(saved,/private|#contato/)
  visit('/blog/?utm_source=google')
  assert.equal(visit('/').utm_medium,'')
  assert.equal(visit('/').utm_source,'google')
  now += 1800000
  assert.equal(visit('/').utm_source,'')
  visit('/?utm_source=teste')
  consent='no'
  assert.equal(visit('/').utm_source,'')
  assert.equal(saved,'')
  consent='yes'
  saved='invalid'
  assert.equal(visit('/').landingPage,'/')
  context.sessionStorage=null
  assert.equal(visit('/?utm_source=teste%00').utm_source,'teste')
})
