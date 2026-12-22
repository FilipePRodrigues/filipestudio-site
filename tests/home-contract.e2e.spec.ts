import { test, expect, type Page } from '@playwright/test'

const sections = ['topo', 'servicos', 'processo', 'portfolio', 'planos', 'beneficios', 'sobre', 'pixel-world', 'faq', 'contato']

test.beforeEach(async ({ page, baseURL }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('response', response => {
    if (response.url().startsWith(baseURL!) && response.status() >= 400)
      errors.push(response.status() + ' ' + response.url())
  })
  // Evita registrar visitas sintéticas no Analytics.
  await page.route('https://www.googletagmanager.com/**', route => route.fulfill({ contentType: 'application/javascript', body: '' }))
  failures.set(page, errors)
})
const failures = new WeakMap<Page, string[]>()
test.afterEach(({ page }) => {
  expect(failures.get(page), 'Erros de console, execução ou recursos locais').toEqual([])
})

async function home(page: Page) {
  await page.goto('./#topo')
  await expect(page.locator('#hero-title')).toBeVisible()
}

test('entrada direta permite pular a intro e exibe a escultura', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('./', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('.brand-intro')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('.brand-intro')).toHaveCount(0)
  await expect(page.locator('.sculpture canvas')).toBeVisible()
})

test('abertura mobile termina sozinha e libera a escultura', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('./', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('#hero-title')).toHaveCSS('opacity', '1')
  await expect(page.locator('.brand-intro')).toHaveCount(0)
  await expect(page.locator('.sculpture canvas')).toBeVisible()
  await expect(page.locator('#studio-fonts')).toHaveAttribute('media', 'all')
})

test.describe('Home e blog', () => {
  test.use({ reducedMotion: 'reduce' })

  test('estrutura, títulos acessíveis, imagens dimensionadas e movimento reduzido', async ({ page }) => {
    await page.goto('./')
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.locator('.brand-intro')).toHaveCount(0)
    for (const id of sections) {
      const section = page.locator('section#' + id)
      await expect(section).toHaveAccessibleName(/\S/)
      await expect(section.locator('h1,h2').first()).toBeVisible()
    }
    await expect(page.locator('#processo ol > li')).toHaveCount(4)
    await expect(page.locator('img:not([width]),img:not([height]),img:not([alt])')).toHaveCount(0)
    await expect(page.locator('.sculpture')).toHaveCSS('animation-name', 'none')
    await expect(page.locator('.story-art canvas')).toHaveCount(2)
  })

  test('portfólio apresenta apenas os dois projetos publicados', async ({ page }) => {
    await page.goto('./#portfolio')
    const cards = page.locator('#portfolio .portfolio-card')
    await expect(cards.locator('h3')).toHaveText(['Preço Absurdo', 'Filipe Studio'])
    await expect(page.locator('a[href*="hora-certa"], img[src*="hora-certa"], #testimonials-title')).toHaveCount(0)
    await expect(page.locator('#portfolio')).not.toContainText('Hora Certa')
    await expect(page.locator('#servicos a[href="#contato"]')).toHaveCount(6)
  })

  for (const width of [390, 1440]) {
    test('estudos de caso, acesso direto e retorno em ' + width + 'px', async ({ page }) => {
      await page.setViewportSize({ width, height: 844 })
      await page.goto('./#portfolio')
      await page.locator('#portfolio').getByRole('link', { name: /Estudo de caso/ }).first().click()
      await expect(page).toHaveURL(/projetos\/preco-absurdo\/$/)
      await page.reload()
      await expect(page.locator('h1')).toHaveText('Preço Absurdo')
      await page.getByRole('button', { name: 'Ativar modo claro' }).click()
      await page.getByRole('link', { name: /Próximo projeto/ }).click()
      await expect(page.locator('h1')).toHaveText('Filipe Studio')
      await expect(page.locator('html')).toHaveClass(/light/)
      await expect(page.locator('main figure img').first()).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      await page.getByRole('link', { name: 'Conversar sobre meu projeto' }).click()
      await expect(page.locator('#contato')).toBeInViewport()
    })
  }

  test('CTAs, destinos internos e links externos', async ({ page }) => {
    await home(page)
    const invalid = await page.locator('a[href]').evaluateAll(links => links.flatMap(link => {
      const href = link.getAttribute('href')!
      if (href.startsWith('#/')) return [href]
      if (href.startsWith('#')) return document.getElementById(href.slice(1)) ? [] : [href]
      const base = new URL('./', document.baseURI).pathname
      if (href.startsWith(base)) {
        return /^(?:blog(?:\/constancia)?|projetos(?:\/(?:preco-absurdo|filipe-studio))?|servicos(?:\/[a-z-]+)?)\/$/.test(href.slice(base.length)) ? [] : [href]
      }
      if (!/^(https:\/\/|mailto:)/.test(href)) return [href]
      return link.getAttribute('target') === '_blank' && !/noopener|noreferrer/.test(link.getAttribute('rel') || '') ? [href] : []
    }))
    expect(invalid).toEqual([])
    await expect(page.locator('#portfolio a[href^="https://"]').first()).toBeVisible()
    await expect(page.locator('.floating-whatsapp')).toHaveAttribute('href', /^https:\/\/wa\.me\/\d+\?text=.+/)
    for (const [source, target] of [['topo','portfolio'], ['topo','contato'], ['planos','contato']]) {
      await page.locator('#' + source + ' a[href="#' + target + '"]').first().click()
      await expect(page).toHaveURL(new RegExp('#' + target + '$'))
      await expect(page.locator('#' + target)).toBeInViewport()
    }
  })

  test('blog, atalho de teclado, artigo, retorno e artigo inexistente', async ({ page }) => {
    await home(page)
    await page.locator('header nav a[href$="/blog/"]').click()
    await expect(page.locator('main h1')).toContainText('Histórias')
    await page.locator('.skip-link').press('Enter')
    await expect(page.locator('main')).toBeFocused()
    await expect(page).toHaveURL(/\/blog\/$/)
    await page.locator('main a[href$="/blog/constancia/"]').click()
    await expect(page.locator('main h1')).toContainText('constância')
    await expect(page).toHaveTitle(/constância/)
    await page.locator('header a[href$="#topo"]').click()
    await expect(page.locator('#hero-title')).toBeVisible()
    await page.goto('./#/blog/constancia')
    await expect(page).toHaveURL(/\/blog\/constancia\/$/)
    await page.reload()
    await expect(page.locator('main h1')).toContainText('constância')
    await page.goto('./#/blog/inexistente-teste')
    await expect(page.locator('main')).toContainText(/não encontrad/i)
  })

  for (const width of [390, 1440]) {
    test('serviços, acesso direto e orçamento em ' + width + 'px', async ({ page }) => {
      await page.setViewportSize({ width, height: 844 })
      await home(page)
      await page.locator('#servicos a[href$="/servicos/landing-pages/"]').click()
      await page.reload()
      await expect(page.locator('main h1')).toContainText('Landing pages')
      await expect(page.locator('.service-intro img')).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      await page.locator('main a[href$="#contato"]').first().click()
      await expect(page.locator('#contato')).toBeInViewport()
    })
  }

  test('tema persiste ao recarregar e volta ao escuro', async ({ page }) => {
    await home(page)
    await expect(page.locator('html')).toHaveClass(/dark/)
    await page.getByRole('button', { name: 'Ativar modo claro' }).click()
    await page.reload()
    await expect(page.locator('html')).toHaveClass(/light/)
    await page.getByRole('button', { name: 'Ativar modo escuro' }).click()
    await expect.poll(() => page.evaluate(() => localStorage.getItem('filipestudio-theme'))).toBe('dark')
  })

  test('FAQ mantém uma resposta por vez e aceita teclado e cliques rápidos', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await home(page)
    const questions = page.locator('#faq button')
    const panels = page.locator('#faq .faq-panel:visible')
    await expect(questions).toHaveCount(6)
    await page.locator('#faq').scrollIntoViewIfNeeded()
    for (let i = 0; i < 6; i++) {
      const button = questions.nth(i)
      await button.click()
      await expect(button).toHaveAttribute('aria-expanded', 'true')
      await expect(panels).toHaveCount(1)
      await expect(panels).toHaveAttribute('id', (await button.getAttribute('aria-controls'))!)
      await expect(panels).toHaveCSS('opacity', '1')
      await expect(page.locator('#faq .faq-item:visible')).toHaveCount(6)
      await expect(page.locator('#faq .faq-item').nth(i)).toHaveCSS('opacity', '1')
    }
    for (const i of [0,3,1,5,2,4,0,3,5,1]) await questions.nth(i).click()
    await expect(panels).toHaveCount(1)
    await questions.nth(1).press('Enter')
    await expect(panels).toHaveCount(0)
    await questions.nth(2).press('Space')
    await expect(questions.nth(2)).toBeFocused()
    await expect(panels).toHaveCount(1)
  })

  test('contato valida campos e permite continuar por WhatsApp e e-mail', async ({ page }) => {
    const submissions: string[] = []
    await page.route('**/leads', route => {
      submissions.push(route.request().postDataJSON().whatsapp)
      return route.fulfill({ status: 201, headers: { 'Access-Control-Allow-Origin': '*' }, json: { stored: true } })
    })
    await page.addInitScript(() => {
      window.open = url => {
        document.documentElement.dataset.opened = String(url)
        return null
      }
    })
    await home(page)
    const submit = page.locator('#contato button[type=submit]')
    await submit.click()
    await expect(page.locator('#name')).toBeFocused()
    await expect(page.locator('form [aria-invalid=true]')).toHaveCount(4)
    await expect(page.locator('html')).not.toHaveAttribute('data-opened')
    await page.locator('#name').fill('Teste Filipe')
    await page.locator('#whatsapp').fill('31999990000')
    await expect(page.locator('#whatsapp')).toHaveValue('(31) 99999-0000')
    await page.locator('#projectType').selectOption('landing-page')
    await page.locator('#message').fill('Projeto fictício para validação de formulário.')
    await submit.click()
    await expect(page.locator('#form-success')).toBeVisible()
    const whatsapp = await page.locator('#form-success a[href^="https://wa.me/"]').getAttribute('href')
    if (process.env.STUDIO_VALIDATE_LEADS || submissions.length) {
      expect(submissions).toEqual(['(31) 99999-0000'])
      await expect(page.locator('#form-success')).toContainText('Solicitação recebida!')
      await expect(submit).toBeDisabled()
    } else {
      await expect(page.locator('html')).toHaveAttribute('data-opened', whatsapp!)
    }
    expect(new URL(whatsapp!).searchParams.get('text')).toContain('Projeto fictício')
    await expect(page.locator('#form-success a[href^="mailto:"]')).toHaveAttribute('href', /subject=.+&body=.+/)
  })

  if (process.env.STUDIO_VALIDATE_LEADS) {
    test('conversão após gravação confirmada, sem dados do formulário', async ({ page }) => {
      const ids: string[] = []
      const requests: Record<string,string>[] = []
      await page.addInitScript(() => localStorage.setItem('studio-metrics', 'yes'))
      await page.route('https://leads.example.invalid/leads', route => {
        const body = route.request().postDataJSON()
        requests.push(body)
        ids.push(body.requestId)
        const stored = ids.length > 1
        return route.fulfill({
          status: stored ? 201 : 200, headers: { 'Access-Control-Allow-Origin': '*' }, json: { stored },
        })
      })
      await page.goto('./servicos/?utm_source=instagram&utm_campaign=teste&email=private')
      await page.locator('a[data-cta-source="directory_end"]').click()
      await expect(page.locator('#name')).toBeVisible()
      const events = () => page.evaluate(() =>
        (Reflect.get(window, 'dataLayer') ?? []).filter((row: string[]) => row[0] === 'event')
          .map((row: string[]) => row[1]) as string[])
      await page.locator('#contato button[type=submit]').click()
      expect(ids).toHaveLength(0)
      await page.locator('#name').fill('Nome fictício')
      await page.locator('#whatsapp').fill('31999990000')
      await page.locator('#projectType').selectOption('outro')
      await page.locator('#message').fill('Mensagem privada de teste')
      const submit = page.locator('#contato button[type=submit]')
      await submit.click()
      await expect(page.locator('#form-success')).toContainText('Não foi possível confirmar')
      await expect(page.locator('#message')).toHaveValue('Mensagem privada de teste')
      expect(await events()).not.toContain('generate_lead')
      await submit.click()
      await expect(page.locator('#form-success')).toContainText('Solicitação recebida!')
      expect(ids[0]).toBeTruthy()
      for (const request of requests) {
        expect(request.utm_source).toBe('instagram')
        expect(request.utm_campaign).toBe('teste')
        expect(request.landingPage).toMatch(/\/servicos\/$/)
      }
      expect(ids).toEqual([ids[0], ids[0]])
      expect((await events()).filter(name => ['form_start','form_error','lead_attempt','generate_lead'].includes(name)))
        .toEqual(['form_error','form_start','lead_attempt','form_error','lead_attempt','generate_lead'])
      const data = await page.evaluate(() => JSON.stringify(Reflect.get(window,'dataLayer')))
      expect(data).not.toMatch(/Nome fictício|99999-0000|Mensagem privada/)
    })
  }

  test('menu móvel restaura foco, navega e libera rolagem ao ampliar', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await home(page)
    const burger = page.locator('.nav-burger')
    const menu = page.locator('#mobile-menu')
    await burger.click()
    await expect(menu.locator('a').first()).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(burger).toBeFocused()
    await burger.click()
    await menu.locator('a[href="#servicos"]').click()
    await expect(menu).toBeHidden()
    await expect(page.locator('#servicos')).toBeInViewport()
    await burger.click()
    await page.setViewportSize({ width: 1024, height: 800 })
    await expect(burger).toHaveAttribute('aria-expanded', 'false')
    await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden')
  })

  test('galeria de 12 artes avança e retorna', async ({ page }) => {
    await home(page)
    const track = page.locator('.art-track')
    await expect(track.locator('img')).toHaveCount(12)
    await page.getByRole('button', { name: 'Próximas artes' }).click()
    await expect.poll(() => track.evaluate(el => el.scrollLeft)).toBeGreaterThan(0)
    await page.getByRole('button', { name: 'Artes anteriores' }).click()
    await expect.poll(() => track.evaluate(el => el.scrollLeft)).toBeLessThan(2)
  })

  for (const width of [320,375,390,430,768,1024,1366,1440,1920,2560]) {
    test('layout em ' + width + 'px nos dois temas', async ({ page }, info) => {
      await page.setViewportSize({ width, height: width < 768 ? 844 : 960 })
      await home(page)
      for (const theme of ['dark','light']) {
        if (theme === 'light') await page.getByRole('button', { name: 'Ativar modo claro' }).click()
        await expect(page.locator('html')).toHaveClass(new RegExp(theme))
        await page.evaluate(async () => { await document.fonts.ready })
        const overflow = await page.evaluate(() => {
          const nodes = document.querySelectorAll('h1,h2,h3,p,nav,form,article,li')
          return Array.from(nodes).filter(el => el.clientWidth && el.scrollWidth > el.clientWidth + 2)
            .map(el => el.textContent?.slice(0, 45))
        })
        expect(overflow).toEqual([])
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
        if (![390, 1440].includes(width)) continue
        for (const id of ['topo','beneficios','sobre','portfolio','contato']) {
          const section = page.locator('#' + id)
          await section.scrollIntoViewIfNeeded()
          await section.locator('img').evaluateAll(images => Promise.all(images.map(img => (img as HTMLImageElement).decode())))
          const name = [id,width,theme].join('-') + '.png'
          const options = { animations: 'disabled' as const, caret: 'hide' as const }
          if (process.env.COMPARE_VISUAL === '1') {
            await expect(section).toHaveScreenshot(name, { ...options, maxDiffPixelRatio: 0.002 })
          } else {
            await info.attach(name, { body: await section.screenshot(options), contentType: 'image/png' })
          }
        }
      }
    })
  }
})

test('origem dos cliques de orçamento, portfólio e WhatsApp', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('studio-metrics', 'yes'))
  await home(page)
  await page.locator('a[data-cta-source="floating"]').waitFor({ state: 'attached' })
  const clicks = await page.evaluate(() => {
    document.addEventListener('click', e => e.preventDefault(), true)
    for (const selector of ['.btn-primary[data-cta-source="hero"]', '.btn-secondary[data-cta-source="hero"]', 'a[data-cta-source="floating"]']) {
      document.querySelector<HTMLElement>(selector)!.click()
    }
    return Array.from((Reflect.get(window, 'dataLayer') ?? []) as [string,string,Record<string,string>][])
      .filter(row => row[0] === 'event' && row[1].startsWith('click_'))
      .map(row => [row[1], row[2].cta_source, row[2].cta_action])
  })
  expect(clicks).toEqual([
    ['click_cta','hero','quote'], ['click_cta','hero','portfolio'], ['click_whatsapp','floating','whatsapp'],
  ])
})

test('interesse por item e distinção entre lista e estudo de caso', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('studio-metrics', 'yes'))
  const events = () => page.evaluate(() =>
    Array.from((Reflect.get(window, 'dataLayer') ?? []) as [string,string,Record<string,string>][])
      .filter(row => row[0] === 'event')
      .map(row => [row[1], row[2].interest_id, row[2].cta_action].join(':')))
  await home(page)
  for (const [kind, id] of [['service','landing-pages'],['project','preco-absurdo'],['plan','essencial']]) {
    const card = page.locator(`[data-interest="${id}"]`)
    await card.scrollIntoViewIfNeeded()
    await expect.poll(events).toContain(`view_${kind}:${id}:`)
    await card.locator('a').first().evaluate(link => {
      link.addEventListener('click', e => e.preventDefault(), {once:true})
      ;(link as HTMLElement).click()
    })
    expect(await events()).toContain(kind === 'plan' ? 'click_cta:essencial:quote' : `click_interest:${id}:details`)
  }
  await page.goto('./projetos/')
  await expect(page.locator('h1')).toBeVisible()
  expect((await events()).some(event => event.startsWith('view_case_study:'))).toBe(false)
  await page.locator('[data-interest="preco-absurdo"] a').click()
  await expect.poll(events).toContain('view_case_study:preco-absurdo:')
})
