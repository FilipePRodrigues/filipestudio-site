import { readFile, access } from 'node:fs/promises'
import { join } from 'node:path'
import assert from 'node:assert/strict'

const dir = process.argv[2] || 'dist'
const read = file => readFile(join(dir,file),'utf8')
const sitemap = await read('sitemap.xml')
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1])
assert.ok(urls.length >= 14)
const site = new URL(urls[0])
assert.ok((await read('robots.txt')).includes(site.href+'sitemap.xml'))
const descriptions = new Set()
for (const url of urls) {
  assert.ok(url.startsWith(site.href) && !url.includes('#') && !url.includes('?'), url)
  const html = await read(url.slice(site.href.length)+'index.html')
  assert.ok(html.includes('rel="canonical" href="'+url+'"'),url)
  assert.equal(html.match(/<h1[ >]/g)?.length,1,url)
  assert.equal(html.match(/rel="canonical"/g)?.length,1,url)
  const description = html.match(/name="description"\s+content="([^"]+)"/)?.[1]
  assert.ok(description && !descriptions.has(description),url)
  descriptions.add(description)
  assert.ok(html.includes('property="og:url" content="'+url+'"'),url)
  assert.ok(html.includes('name="twitter:card"'),url)
  const schemas = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  assert.ok(schemas.length,url)
  for (const schema of schemas) assert.ok(JSON.parse(schema[1])['@type'])
  for (const [,path] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const target = new URL(path,url)
    if (target.origin !== site.origin) continue
    assert.ok(target.pathname.startsWith(site.pathname),path)
    assert.ok(!target.hash.startsWith('#/'),path)
    if (target.pathname.endsWith('/')) assert.ok(urls.includes(target.origin+target.pathname),path)
    else await access(join(dir,target.pathname.slice(site.pathname.length)))
  }
  for (const [img] of html.matchAll(/<img [^>]+>/g)) assert.match(img,/alt="/)
}
assert.ok((await read('404.html')).includes('content="noindex"'))
console.log(urls.length+' páginas e 404 verificadas em '+site.href)
