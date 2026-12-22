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
  if (location.pathname.includes('/projetos/')) emit('view_case_study')
  window.addEventListener('studio-event', ({detail}) => {
    if (['generate_lead', 'form_error', 'form_start'].includes(detail)) emit(detail)
  })
  document.addEventListener('click', event => {
    const link = event.target.closest('a')
    if (!link) return
    if (link.hostname === 'wa.me') emit('click_whatsapp')
    else if (link.protocol === 'mailto:') emit('click_email')
    else if (link.matches('.btn-primary,.btn-secondary,[href="#contato"]')) emit('click_cta')
  })
  const seen = new Set()
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      const el = entry.target
      observer.unobserve(el)
      const name = el.id === 'planos' ? 'view_pricing' : el.matches('.service-card') ? 'view_service' : 'view_project'
      const position = Array.from(document.querySelectorAll('.service-card,.portfolio-card,#planos')).indexOf(el)
      if (!seen.has(position)) emit(name, { position })
      seen.add(position)
    }
  })
  const scan = () => document.querySelectorAll('.service-card,.portfolio-card,#planos').forEach(el => observer.observe(el))
  scan()
  new MutationObserver(scan).observe(document.getElementById('root'), { childList:true })
})()
