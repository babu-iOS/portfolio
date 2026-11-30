import { BookOpen, Gauge, Layers, Users } from 'lucide-react'
import { about, profile } from '../data/profile'
import Rich from './Rich'
import Reveal from './Reveal'
import Tilt from './Tilt'
import SectionHeading from './SectionHeading'

const icons = { layers: Layers, gauge: Gauge, users: Users, book: BookOpen }

export default function About() {
  return (
    <section id="about" className="relative py-10 sm:py-14 lg:py-16">
      <div className="container-x">
        <SectionHeading eyebrow={about.eyebrow} title={about.title} />

        <div className="mt-8 sm:mt-10 grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <div>
            <Reveal>
              <p className="text-2xl font-medium leading-snug tracking-tight sm:text-[28px]">
                <Rich text={about.lead} mark="text-gradient" />
              </p>
            </Reveal>
            {about.paragraphs.map((p, i) => (
              <Reveal key={i} delay={0.05 * (i + 1)}>
                <p className={`${i ? 'mt-4' : 'mt-6'} text-lg leading-relaxed text-muted`}>
                  <Rich text={p} mark="text-fg" />
                </p>
              </Reveal>
            ))}

            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {about.principles.map((p, i) => {
                const Icon = icons[p.icon] ?? Layers
                return (
                <Reveal key={p.title} delay={0.05 * i}>
                  <Tilt rounded="rounded-3xl" max={10}>
                  <div className="surface edge-glow group h-full rounded-3xl p-5 transition-shadow duration-500 hover:shadow-card [transform-style:preserve-3d]">
                    <div className="pop grid h-10 w-10 place-items-center rounded-2xl bg-swift-500/10 text-swift-500 transition-transform duration-500">
                      <Icon size={19} />
                    </div>
                    <h3 className="mt-4 font-semibold tracking-tight">{p.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">{p.text}</p>
                  </div>
                  </Tilt>
                </Reveal>
                )
              })}
            </div>
          </div>

          <Reveal delay={0.1}>
            <div className="surface rounded-[32px] p-7 sm:p-9">
              <p className="eyebrow">{about.journeyTitle}</p>
              <ol className="relative mt-6 space-y-7 border-l hairline pl-6">
                {about.journey.map((j) => (
                  <li key={j.year} className="relative">
                    <span className="absolute -left-[31px] top-1.5 h-2.5 w-2.5 rounded-full bg-swift-500 ring-4 ring-bg" />
                    <p className="font-mono text-sm font-semibold text-swift-500">{j.year}</p>
                    <p className="mt-1 leading-relaxed text-muted">{j.text}</p>
                  </li>
                ))}
              </ol>
              <div className="mt-8 flex flex-wrap gap-2 border-t hairline pt-6">
                <span className="chip">Based in {profile.location.split(',')[0]}</span>
                {profile.languages.map((l) => (
                  <span key={l} className="chip">
                    Speaks {l}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
