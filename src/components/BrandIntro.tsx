import { useEffect, useState } from 'react'
import { assetUrl } from '../lib/asset.ts'

export function BrandIntro() {
  const [active, setActive] = useState(() =>
    !location.hash && !matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    if (!active) return
    const finish = () => setActive(false)
    const events = ['keydown', 'wheel', 'hashchange', 'pagehide'] as const
    events.forEach(event => window.addEventListener(event, finish, { passive: true }))
    const fallback = window.setTimeout(finish, 2400)
    return () => {
      events.forEach(event => window.removeEventListener(event, finish))
      window.clearTimeout(fallback)
    }
  }, [active])

  if (!active) return null
  return (
    <div
      className={leaving ? 'brand-intro leaving' : 'brand-intro'}
      aria-hidden="true"
      onClick={() => setActive(false)}
      onAnimationStart={event => {
        if (event.target === event.currentTarget) setLeaving(true)
      }}
      onAnimationEnd={event => {
        if (event.target === event.currentTarget) setActive(false)
      }}
    >
      <div className="intro-lockup">
        <svg viewBox="0 0 480 144" fill="none">
          <defs>
            <linearGradient id="intro-spectrum" x1="0" y1=".8" x2="1" y2=".2">
              <stop stopColor="#9555ff" />
              <stop offset=".5" stopColor="#577fff" />
              <stop offset="1" stopColor="#40e6ff" />
            </linearGradient>
          </defs>
          <rect x="1" y="1" width="478" height="142" rx="71" stroke="#a1baff22" />
          <rect className="intro-trace" x="1" y="1" width="478" height="142" rx="71"
            stroke="url(#intro-spectrum)" strokeWidth="1.6" strokeLinecap="round" pathLength="1" />
        </svg>
        <img src={assetUrl('/monogram.svg')} width="88" height="88" alt="" />
        <div className="intro-word">Filipe<span>Studio</span></div>
      </div>
    </div>
  )
}
