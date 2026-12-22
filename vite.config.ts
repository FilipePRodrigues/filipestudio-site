import { DEFAULT_URL } from './src/lib/siteUrl.ts'
import { projectPages } from './scripts/project-pages.ts'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({mode}) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const site = env.VITE_SITE_URL || DEFAULT_URL
  if (site !== DEFAULT_URL && (new URL(site).origin + '/' !== site || !site.startsWith('https://'))) {
    throw Error('VITE_SITE_URL deve ser a origem HTTPS com barra final')
  }
  const origin = env.VITE_LEAD_API_ORIGIN
  if (origin && (new URL(origin).origin !== origin ||
    !/^https:\/\//.test(origin) && !/^http:\/\/127\.0\.0\.1:\d+$/.test(origin))) {
    throw Error('Use a origem HTTPS da API sem caminho ou barra final')
  }
  const id = env.VITE_GA_ID
  if (id && !/^G-[A-Z0-9]+$/.test(id)) throw Error('VITE_GA_ID inválido')
  return {
    base: new URL(site).pathname,
    plugins: [react(), tailwindcss(), projectPages(site), {
      name: 'studio-settings',
      transformIndexHtml(html) {
        html = html.replaceAll(DEFAULT_URL, site).replaceAll('href="/filipestudio-site/', 'href="' + new URL(site).pathname)
        if (origin) html = html.replace("connect-src 'self'", "connect-src 'self' " + origin)
        return id === undefined ? html : html.replace('data-measurement="G-3FSGBG9RPX"', 'data-measurement="' + id + '"')
      },
    }],
    build: {
      target: 'es2020',
      cssCodeSplit: true,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/react') || id.includes('node_modules/scheduler')) {
              return 'react'
            }
            if (id.includes('node_modules/marked') || id.includes('node_modules/dompurify')) {
              return 'blog-vendor'
            }
            return undefined
          },
        },
      },
    },
  }
})
