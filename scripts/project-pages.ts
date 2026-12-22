import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { Plugin } from 'vite'
import { projects } from '../src/data/projects.ts'
import { SITE_META } from '../src/lib/siteMeta.ts'

const escape = (text: string) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')

// GitHub Pages precisa de um index.html real para cada link direto.
export function projectPages(): Plugin {
  return {
    name: 'project-pages',
    apply: 'build',
    async writeBundle({ dir }) {
      if (!dir) throw new Error('Diretório de saída ausente')
      const template = await readFile(join(dir, 'index.html'), 'utf8')
      for (const project of projects) {
        const folder = join(dir, 'projetos', project.slug)
        const url = SITE_META.url + 'projetos/' + project.slug + '/'
        const title = escape(project.title + ' — Estudo de caso | Filipe Studio')
        const image = project.gallery[0]
        const html = template
          .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '')
          .replace(/<meta\s+(?:name|property)="(?:description|og:[^"]+|twitter:[^"]+)"[^>]*>/g, '')
          .replace(/<link rel="canonical"[^>]*>/, '')
          .replace(/<title>.*?<\/title>/, () => `<title>${title}</title>
    <link rel="canonical" href="${url}" />
    <meta name="description" content="${escape(project.description)}" />
    <meta property="og:type" content="article" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${escape(project.description)}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${SITE_META.url + image.file}" />
    <meta name="twitter:card" content="summary_large_image" />`)
        await mkdir(folder, { recursive: true })
        await writeFile(join(folder, 'index.html'), html)
      }
    },
  }
}
