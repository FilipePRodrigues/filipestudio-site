const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const
const storageKey = 'filipestudio:campaign:v1'
const timeout = 30 * 60 * 1000

function clean(value: unknown) {
  return typeof value === 'string' ? value.replace(/\p{Cc}/gu, '').trim().slice(0, 100) : ''
}

function campaign(values: Record<string, unknown>) {
  return Object.fromEntries(keys.map(key => [key, clean(values[key])]))
}

// Atribuição do orçamento. Não compartilha a consulta da URL com o Analytics.
export function captureCampaign() {
  const params = new URLSearchParams(location.search)
  const current = campaign(Object.fromEntries(keys.map(key => [key, params.get(key)])))
  const entry = { landingPage: location.pathname.slice(0, 200), ...current }
  const now = Date.now()
  try {
    if (navigator.doNotTrack === '1' || Reflect.get(navigator, 'globalPrivacyControl') ||
        localStorage.getItem('studio-metrics') === 'no') {
      sessionStorage.removeItem(storageKey)
      return entry
    }
    let selected = entry
    if (!Object.values(current).some(Boolean)) {
      const raw = sessionStorage.getItem(storageKey)
      let saved
      try { saved = raw && JSON.parse(raw) } catch { saved = null }
      if (typeof saved?.at === 'number' && saved.at <= now && now - saved.at < timeout &&
          typeof saved.landingPage === 'string' && /^\/(?!\/)[^?#]{0,199}$/.test(saved.landingPage)) {
        selected = { landingPage: saved.landingPage, ...campaign(saved) }
      }
    }
    sessionStorage.setItem(storageKey, JSON.stringify({ ...selected, at: now }))
    return selected
  } catch {
    return entry
  }
}
