interface Testimonial {
  author: string
  company?: string
  role?: string
  project: string
  quote: string
  photo?: string
  reference?: string
}

// Inclua somente relatos aprovados, com autorização específica para a foto.
const published: Testimonial[] = []

export function Testimonials() {
  if (!published.length) return null
  return (
    <section aria-labelledby="testimonials-title" className="mx-auto max-w-6xl px-5 py-16">
      <h2 id="testimonials-title" className="luxury-title text-center text-4xl font-bold">Quem já trabalhou comigo</h2>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {published.map(item => (
          <figure key={item.author + item.project} className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6">
            <blockquote className="text-lg">{item.quote}</blockquote>
            <figcaption className="mt-5">
              {item.photo && <img src={item.photo} alt="" width={48} height={48} loading="lazy" className="rounded-full" />}
              <strong>{item.author}</strong>
              <p>{[item.role, item.company, item.project].filter(Boolean).join(' · ')}</p>
              {item.reference && <a className="underline" href={item.reference}>Ver depoimento original</a>}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}
