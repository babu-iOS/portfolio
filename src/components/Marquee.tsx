import { skills } from '../data/profile'

/** Infinite 3D-tilted ticker of every skill, between the hero and About. */
export default function Marquee() {
  const items = skills.flatMap((g) => g.items.map((i) => i.name))
  const row = [...items, ...items]
  return (
    <div className="relative overflow-hidden py-4 [perspective:900px] sm:py-6" aria-label="Skills I work with">
      <div className="marquee-tilt">
        <div className="mask-x flex overflow-hidden border-y hairline bg-bg2/60 py-4 backdrop-blur sm:py-5">
          <ul className="marquee flex shrink-0 items-center gap-8 pr-8 sm:gap-12 sm:pr-12">
            {row.map((s, i) => (
              <li key={i} aria-hidden={i >= items.length} className="flex items-center gap-8 whitespace-nowrap text-lg font-semibold tracking-tight text-fg/80 sm:gap-12 sm:text-2xl">
                {s}
                <span className="h-1.5 w-1.5 rounded-full bg-swift-500" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
