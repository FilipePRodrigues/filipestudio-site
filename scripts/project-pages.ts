import { mkdir, mkdtemp, readFile, writeFile, rm } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

type Page = {path:string; title:string; description:string; image?:string; body:string; schema?:Record<string,unknown>}
const escape = (s:string) => s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')

async function prerender(base:string): Promise<Page[]> {
  const outDir = await mkdtemp(resolve('node_modules/.studio-'))
  try {
    await build({configFile:false,base,plugins:[react()],logLevel:'error',publicDir:false,
      build:{ssr:'scripts/prerender.tsx',outDir,rollupOptions:{output:{entryFileNames:'pages.mjs'}}}})
    const entry = await import(pathToFileURL(join(outDir,'pages.mjs')).href)
    return entry.pages()
  } finally {
    await rm(outDir,{recursive:true,force:true})
  }
}

function documentFor(template:string, page:Page, site:string) {
  const body = template.replace('<div id="root"></div>', () => '<div id="root">'+page.body+'</div>')
  if (!page.path) return body
  const url = site + page.path + '/'
  const image = new URL(page.image || site+'og-image.png',site).href
  const title = escape(page.title)
  const description = escape(page.description)
  const schema = JSON.stringify({'@context':'https://schema.org','@type':'CollectionPage',url,
    name:page.title,description:page.description,image,...page.schema}).replaceAll('<','\\u003c')
  const head = page.path === '404' ? '<meta name="robots" content="noindex" />' : `
    <link rel="canonical" href="${url}" />
    <meta name="description" content="${description}" />
    <meta property="og:type" content="${page.path.startsWith('blog/') ? 'article' : 'website'}" />
    <meta property="og:locale" content="pt_BR" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${escape(image)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${description}" />
    <meta name="twitter:image" content="${escape(image)}" />
    <script type="application/ld+json">${schema}</script>`
  return body.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g,'')
    .replace(/<meta\s+(?:name|property)="(?:description|og:[^"]+|twitter:[^"]+)"[^>]*>/g,'')
    .replace(/<link rel="canonical"[^>]*>/g,'')
    .replace(/<title>.*?<\/title>/,()=>`<title>${title}</title>${head}`)
}

export function projectPages(site:string):Plugin {
  let base:string
  return {
    name:'static-pages', apply:'build',
    configResolved(config) { base=config.base },
    async writeBundle({dir}) {
      if (!dir) throw Error('Diretório de saída ausente')
      const template = await readFile(join(dir,'index.html'),'utf8')
      const urls = new Set<string>()
      const titles = new Set<string>()
      for (const page of await prerender(base)) {
        if (page.path && !/^[a-z0-9-]+(?:\/[a-z0-9-]+)?$/.test(page.path)) throw Error('Rota inválida')
        const url = site + (page.path ? page.path+'/' : '')
        if (urls.has(url)) throw Error('Rota duplicada: '+url)
        const html = documentFor(template,page,site)
        if (page.path === '404') {
          await writeFile(join(dir,'404.html'), html)
          continue
        }
        if (titles.has(page.title) || !html.includes('rel="canonical" href="' + url + '"') ||
            (html.match(/<h1[ >]/g) || []).length !== 1 || !html.includes('property="og:image"')) {
          throw Error('Revise título, canonical, imagem e H1 de '+url)
        }
        titles.add(page.title)
        urls.add(url)
        const folder=join(dir,page.path)
        await mkdir(folder,{recursive:true})
        await writeFile(join(folder,'index.html'),html)
      }
      await writeFile(join(dir,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Array.from(urls,url=>'<url><loc>'+url+'</loc></url>').join('\n')}
</urlset>\n`)
      await writeFile(join(dir,'robots.txt'),'User-agent: *\nAllow: /\n\nSitemap: '+site+'sitemap.xml\n')
    },
  }
}
