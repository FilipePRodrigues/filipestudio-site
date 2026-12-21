import { BENEFITS } from '../data/content.ts'
import { FeatureHeading } from './FeatureHeading.tsx'
import { StudioStory } from './StudioStory.tsx'

export function Benefits() {
  return (
    <>
      <StudioStory scene="vendas" />
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 reveal-stagger">
          {BENEFITS.map((benefit) => (
            <div key={benefit.id} className="tilt-panel reveal">
              <div className="benefit-card h-full">
                <FeatureHeading kind="benefit" icon={benefit.icon} title={benefit.title} />
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{benefit.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
