// O script remoto só é carregado após a escolha do visitante.
(() => {
  const key = 'studio-metrics'
  const id = document.currentScript.dataset.measurement
  const allowed = () => {
    try { return navigator.doNotTrack !== '1' && !navigator.globalPrivacyControl && localStorage.getItem(key) === 'yes' }
    catch { return false }
  }
  if (!/^G-[A-Z0-9]+$/.test(id) || !allowed()) return
  window.dataLayer = window.dataLayer || []
  function gtag() { window.dataLayer.push(arguments) }
  gtag('js', new Date())
  gtag('config', id, {
    send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
    page_location: location.origin + location.pathname, page_referrer: '',
  })
  const script = document.createElement('script')
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id
  script.referrerPolicy = 'no-referrer'
  document.head.append(script)
  const emit = (name, extra = {}) => {
    if (allowed()) gtag('event', name, extra)
  }
  emit('page_view')
  const items = new Map([
    ...['sites-institucionais', 'landing-pages', 'one-page', 'redesign', 'seo-tecnico', 'manutencao'].map(id => [id, 'service']),
    ...['preco-absurdo', 'filipe-studio'].map(id => [id, 'project']),
    ...['essencial', 'profissional'].map(id => [id, 'plan']),
  ])
  const itemParams = id => items.has(id) ? { interest_type: items.get(id), interest_id: id } : {}
  const detail = location.pathname.match(/\/(projetos|servicos)\/([^/]+)\/?$/)
  const pageItem = detail?.[2]
  if (detail?.[1] === 'projetos' && items.get(pageItem) === 'project') emit('view_case_study', itemParams(pageItem))
  if (detail?.[1] === 'servicos' && items.get(pageItem) === 'service') emit('view_service_detail', itemParams(pageItem))
  window.addEventListener('studio-event', ({detail}) => {
    if (detail === 'form_whatsapp') emit('click_whatsapp', { cta_source: 'form_submit', cta_action: 'whatsapp' })
    if (detail === 'form_validation_error') emit('form_error', { error_stage: 'validation' })
    if (detail === 'form_delivery_error') emit('form_error', { error_stage: 'delivery' })
    if (['generate_lead', 'lead_attempt', 'form_start'].includes(detail)) emit(detail)
  })
  // Só valores editoriais fixos. Nunca envie a URL ou a mensagem do WhatsApp.
  const sources = new Set([
    'hero', 'nav_desktop', 'nav_mobile', 'services', 'pricing', 'story', 'footer',
    'service_intro', 'directory_end', 'case_study', 'article', 'contact', 'floating',
    'form_error', 'form_result',
  ])
  document.addEventListener('click', event => {
    const link = event.target.closest('a')
    if (!link) return
    const card = link.closest?.('[data-interest]')?.dataset.interest
    const item = link.dataset?.interestTarget || card
    const source = link.dataset?.ctaSource
    const cta_source = sources.has(source) ? source : 'other'
    if (link.hostname === 'wa.me') emit('click_whatsapp', { cta_source, cta_action: 'whatsapp' })
    else if (link.protocol === 'mailto:') emit('click_email')
    else if (link.hash === '#contato' || link.matches('.btn-primary,.btn-secondary')) {
      const action = link.hash === '#contato' ? 'quote' : link.hash === '#portfolio' ? 'portfolio' : 'other'
      emit('click_cta', { cta_source, cta_action: action, ...itemParams(item || pageItem) })
    } else if (items.has(item) || (link.target === '_blank' && items.get(pageItem) === 'project')) {
      emit('click_interest', { ...itemParams(item || pageItem), cta_action: link.target === '_blank' ? 'visit_site' : 'details' })
    }
  })
  const seen = new Set()
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      const el = entry.target
      observer.unobserve(el)
      const id = el.dataset?.interest
      const key = el.id === 'planos' ? 'pricing' : id
      if (seen.has(key)) continue
      if (key === 'pricing') emit('view_pricing')
      else if (items.has(id)) emit('view_' + items.get(id), itemParams(id))
      else continue
      seen.add(key)
    }
  })
  const scan = () => document.querySelectorAll('[data-interest],#planos').forEach(el => {
    if (!seen.has(el.id === 'planos' ? 'pricing' : el.dataset?.interest)) observer.observe(el)
  })
  scan()
  new MutationObserver(scan).observe(document.getElementById('root'), { childList:true })
})()
