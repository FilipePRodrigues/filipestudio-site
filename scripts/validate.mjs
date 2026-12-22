import { once } from 'node:events'
import { spawn } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { preview } from 'vite'

const folder = 'output/validate/' + new Date().toISOString().replaceAll(':', '-')
const dir = resolve(folder)
mkdirSync(dir, { recursive: true })
const results = {}
async function run(name, command, args, env = {}) {
  console.log('\n▶', name)
  const child = spawn(command, args, {
    stdio: 'inherit',
    env: { ...process.env, ...env },
  })
  const [status, signal] = await once(child, 'close')
  if (signal === 'SIGINT') throw new Error('Validação interrompida')
  results[name] = status === 0 ? 'OK' : 'Falhou'
  return status === 0
}

let server
try {
  await run('Lint', 'npm', ['run', 'lint'])
  await run('Unitários', 'npm', ['test'])
  // Isola o build para não substituir a prévia que o usuário já abriu.
  const outDir = folder + '/dist'
  if (await run('Build', 'npm', ['run', 'build', '--', '--outDir', outDir], {
    // O Playwright intercepta esta origem reservada, sem gravar no Neon.
    VITE_LEAD_API_ORIGIN: 'https://leads.example.invalid',
    VITE_GA_ID: 'G-TEST',
  })) {
    await run('SEO', 'node', ['scripts/check-pages.mjs', outDir])
    server = await preview({
      build: { outDir },
      preview: { host: '127.0.0.1', port: 4174, strictPort: false, open: false },
    })
    const url = server.resolvedUrls.local[0]
    console.log('Prévia:', url)
    const response = await fetch(url)
    if (!response.ok) throw new Error('Prévia HTTP ' + response.status)
    await response.text()
    results['Prévia'] = 'OK'
    await run('Playwright', 'playwright', ['test', '--output', resolve(dir, 'test-results')], {
      PLAYWRIGHT_BASE_URL: url,
      STUDIO_VALIDATE_LEADS: '1',
      PLAYWRIGHT_HTML_OUTPUT_DIR: resolve(dir, 'playwright'),
    })
    for (const mode of ['mobile', 'desktop']) {
      const path = resolve(dir, 'lighthouse-' + mode)
      const name = 'Lighthouse ' + mode
      const ok = await run(name, 'npm', ['exec', '--yes', '--package=lighthouse@13.6.0', '--',
        'lighthouse', url, '--chrome-flags=--headless', '--quiet',
        '--output=html', '--output=json', '--output-path=' + path,
        ...(mode === 'desktop' ? ['--preset=desktop'] : []),
      ])
      if (ok) {
        const { categories, audits } = JSON.parse(readFileSync(path + '.report.json', 'utf8'))
        console.table(Object.fromEntries(Object.entries(categories).map(([key, value]) =>
          [key, value.score == null ? 'N/D' : Math.round(value.score * 100)])))
        console.log('LCP:', audits['largest-contentful-paint'].displayValue,
          'CLS:', audits['cumulative-layout-shift'].displayValue)
      }
    }
  }
} catch (error) {
  results['Erro'] = error.message
  console.error(error.message)
} finally {
  await server?.close()
  console.table(results)
  console.log('Resultados:', dir)
  writeFileSync(resolve(dir, 'resumo.json'), JSON.stringify(results, null, 2))
  if (Object.values(results).some(value => value !== 'OK')) process.exitCode = 1
}
