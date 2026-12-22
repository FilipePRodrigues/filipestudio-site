export const apiOrigin = import.meta.env.VITE_LEAD_API_ORIGIN || ''

export function maskPhone(value: string) {
  const digits = value.replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '').slice(0, 11)
  if (digits.length < 3) return digits
  const number = digits.slice(2)
  const split = digits.length === 11 ? 5 : 4
  return '(' + digits.slice(0, 2) + ') ' + number.slice(0, split) +
    (number.length > split ? '-' + number.slice(split) : '')
}

const params = new URLSearchParams(import.meta.env.SSR ? '' : location.search)
const attribution = Object.fromEntries(['utm_source','utm_medium','utm_campaign','utm_content','utm_term']
  .map(key => [key, (params.get(key) || '').slice(0,100)]))

export async function saveLead(payload: object) {
  const response = await fetch(apiOrigin + '/leads', {
    method: 'POST', redirect: 'error', credentials: 'omit', referrerPolicy: 'no-referrer',
    headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(10000),
    body: JSON.stringify({ ...payload, landingPage: location.pathname.slice(0,200), ...attribution }),
  })
  if (![200, 201].includes(response.status) || (await response.json()).stored !== true) throw new Error('Sem confirmação')
  if (response.status === 201) track('generate_lead')
}

export function track(event: 'form_start' | 'form_error' | 'generate_lead') {
  window.dispatchEvent(new CustomEvent('studio-event', { detail: event }))
}
