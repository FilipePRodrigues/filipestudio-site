import { PixelIcon } from './PixelIcon.tsx'

interface FeatureHeadingProps {
  kind: 'service' | 'benefit'
  icon: string
  title: string
}

export function FeatureHeading({ kind, icon, title }: FeatureHeadingProps) {
  const size = kind === 'service' ? 'mt-5 text-xl' : 'mt-4 text-lg'
  return (
    <>
      <div className={kind === 'service' ? 'service-icon' : 'benefit-icon'} aria-hidden="true">
        <PixelIcon name={icon} />
      </div>
      <h3 className={`${size} font-display font-semibold text-slate-900 dark:text-white`}>{title}</h3>
    </>
  )
}
