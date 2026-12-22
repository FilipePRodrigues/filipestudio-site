import { Testimonials } from './components/Testimonials.tsx'
import { lazy, Suspense, useEffect, useState } from 'react'
import { BrandIntro } from './components/BrandIntro.tsx'
import { Benefits } from './components/Benefits.tsx'
import { Contact } from './components/Contact.tsx'
import { FAQ } from './components/FAQ.tsx'
import { FloatingWhatsApp } from './components/FloatingWhatsApp.tsx'
import { Footer } from './components/Footer.tsx'
import { Hero } from './components/Hero.tsx'
import { Metrics } from './components/Metrics.tsx'
import { Navbar } from './components/Navbar.tsx'
import { StudioStory } from './components/StudioStory.tsx'
import { PixelGallery } from './components/PixelGallery.tsx'
import { Portfolio } from './components/Portfolio.tsx'
import { Pricing } from './components/Pricing.tsx'
import { Process } from './components/Process.tsx'
import { Services } from './components/Services.tsx'
import { TechStrip } from './components/TechStrip.tsx'
import { useMouseParallax } from './hooks/useMouseParallax.ts'
import { useScrollReveal } from './hooks/useScrollReveal.ts'
import { useTheme } from './hooks/useTheme.ts'
import { setPageMeta } from './lib/seo.ts'
import { SITE_META } from './lib/siteMeta.ts'

const BASE_URL = SITE_META.url

// Blog components lazy-loaded — marked + dompurify (~150KB) only fetched on blog visit
const BlogIndex = lazy(() => import('./components/blog/BlogIndex.tsx').then((m) => ({ default: m.BlogIndex })))
const BlogArticle = lazy(() => import('./components/blog/BlogPostView.tsx').then(m => ({ default: m.BlogArticle })))

type Route =
  | { name: 'home'; section: string }
  | { name: 'blog' }
  | { name: 'post'; slug: string }

function parseRoute(hash: string): Route {
  const path = location.pathname.slice(import.meta.env.BASE_URL.length).replace(/index\.html$/, '').replace(/\/$/, '')
  const clean = path === 'blog' || path.startsWith('blog/') ? '/' + path : hash.replace(/^#/, '')

  if (clean === '/blog' || clean === '/blog/') {
    return { name: 'blog' }
  }

  if (clean.startsWith('/blog/')) {
    return { name: 'post', slug: clean.slice('/blog/'.length).replace(/\/$/, '') }
  }

  return { name: 'home', section: clean }
}

function useHashRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseRoute(window.location.hash))

  useEffect(() => {
    const onChange = () => setRoute(parseRoute(window.location.hash))
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  return route
}

export function Landing({ section }: { section: string }) {
  useEffect(() => {
    if (!section) {
      window.scrollTo({ top: 0, behavior: 'auto' })
      return
    }
    const el = document.getElementById(section)
    if (el) {
      el.scrollIntoView({ behavior: 'auto', block: 'start' })
    }
  }, [section])

  return (
    <main id="conteudo" tabIndex={-1}>
      <Hero />
      <TechStrip />
      <Services />
      <Benefits />
      <Metrics />
      <Process />
      <Portfolio />
      <Testimonials />
      <Pricing />
      <StudioStory scene="triatlo" />
      <PixelGallery />
      <FAQ />
      <Contact />
    </main>
  )
}

const Directory = lazy(() => import('./components/Directory.tsx'))
const ProjectPage = lazy(() => import('./components/ProjectPage.tsx'))

export default function App() {
  const path = location.pathname.slice(import.meta.env.BASE_URL.length).replace(/index\.html$/, '').replace(/\/$/, '')
  if (path && !/^(?:blog(?:\/[^/]+)?|projetos\/[^/]+)$/.test(path)) {
    return <Suspense fallback={null}><Directory path={path} /></Suspense>
  }
  const project = location.pathname.match(/\/projetos\/([^/]+)(?:\/index\.html|\/)?$/)
  if (!project) return <Site />
  return (
    <Suspense fallback={<p>Carregando projeto…</p>}>
      <ProjectPage slug={project[1]} />
    </Suspense>
  )
}

function Site() {
  const { theme, toggleTheme } = useTheme()
  const route = useHashRoute()

  useScrollReveal(route.name)
  useMouseParallax(route.name)

  // Update meta tags dynamically per route (SPA SEO)
  useEffect(() => {
    if (route.name === 'blog') {
      setPageMeta({
        title: 'Blog — FilipeStudio | Corrida, rotina e vida de dev',
        description:
          'Histórias sobre atletismo, constância, rotina e os bastidores do FilipeStudio — sem papo furado.',
        url: `${BASE_URL}blog/`,
        type: 'website',
      })
    } else if (route.name === 'home') {
      setPageMeta({
        title: SITE_META.title,
        description: SITE_META.description,
        url: SITE_META.url,
        type: 'website',
      })
    }

    // scroll to top on route change
    if (route.name !== 'home') {
      window.scrollTo({ top: 0, behavior: 'auto' })
    }
  }, [route])

  return (
    <>
      {route.name === 'home' && <BrandIntro />}
      <a
        href="#conteudo"
        className="skip-link"
        onClick={(event) => {
          // A âncora não deve substituir a rota do blog.
          event.preventDefault()
          const main = document.getElementById('conteudo')
          main?.focus({ preventScroll: true })
          main?.scrollIntoView()
        }}
      >
        Pular para o conteúdo principal
      </a>

      <Navbar theme={theme} onToggleTheme={toggleTheme} />

      {route.name === 'home' ? <Landing section={route.section} /> : null}

      {route.name === 'blog' ? (
        <main id="conteudo" tabIndex={-1}>
          <Suspense fallback={<BlogLoading />}>
            <BlogIndex />
          </Suspense>
        </main>
      ) : null}

      {route.name === 'post' ? (
        <main id="conteudo" tabIndex={-1}>
          <Suspense fallback={<BlogLoading />}>
            <BlogArticle slug={route.slug} />
          </Suspense>
        </main>
      ) : null}

      <Footer />
      <FloatingWhatsApp />
      <canvas className="pixel-trail" aria-hidden="true" />
    </>
  )
}

function BlogLoading() {
  return (
    <section className="relative py-28">
      <div className="mx-auto max-w-xl px-4 text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-ciano border-t-transparent" />
        <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">Carregando...</p>
      </div>
    </section>
  )
}
