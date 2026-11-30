import { motion } from 'framer-motion'
import { ArrowRight, Download, Mail, MapPin } from 'lucide-react'
import { hero, profile, stats } from '../data/profile'
import Rich from './Rich'
import { ease } from './Reveal'
import HeroPortrait from './HeroPortrait'

function Backdrop() {
  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden>
      {/* aurora */}
      <div className="aurora absolute -inset-[20%] opacity-80" />
      {/* 3D perspective floor */}
      <div className="absolute inset-x-[-50%] bottom-[-8%] h-[60%] [perspective:700px]">
        <div className="grid-floor h-full w-full" />
      </div>
      <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-b from-transparent to-bg" />
    </div>
  )
}

export default function Hero({ ready }: { ready: boolean }) {

  const item = (i: number) => ({
    initial: { opacity: 0, y: 30, rotateX: -40, filter: 'blur(8px)' },
    animate: ready ? { opacity: 1, y: 0, rotateX: 0, filter: 'blur(0px)' } : {},
    transition: { duration: 1, ease, delay: 0.15 + i * 0.08 },
  })

  return (
    <section id="top" className="relative isolate flex items-center overflow-hidden pb-6 pt-16 sm:pt-24 lg:pb-8 lg:pt-28">
      <Backdrop />
      <div className="container-x grid items-center gap-4 lg:grid-cols-[1fr_1fr] lg:gap-10">
        <div className="order-2 text-center [perspective:800px] lg:order-1 lg:text-left">
          <motion.div {...item(0)} className="inline-flex items-center gap-2 rounded-full glass px-3.5 py-1.5 text-xs font-medium text-muted">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            {profile.currentRole}
          </motion.div>

          <motion.p {...item(1)} className="mt-6 text-base font-medium text-muted sm:text-lg">
            {hero.greeting.replace('{name}', profile.name)}
          </motion.p>
          <motion.h1 {...item(2)} className="mt-2 text-[clamp(2.5rem,8vw,5.25rem)] font-semibold leading-[1.02] tracking-tightest">
            <span className="text-chrome">{hero.headline[0]}</span>
            <br />
            <span className="text-gradient-anim">{hero.headline[1]}</span>
          </motion.h1>
          <motion.p {...item(3)} className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg lg:mx-0">
            <Rich text={hero.intro} />
          </motion.p>

          <motion.div {...item(4)} className="mt-8 flex flex-col items-stretch gap-3 min-[420px]:flex-row min-[420px]:flex-wrap min-[420px]:items-center min-[420px]:justify-center lg:justify-start">
            <a href="#work" className="btn-primary group">
              {hero.buttons.work} <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
            </a>
            <a href={profile.resume} download className="btn-secondary">
              <Download size={16} /> {hero.buttons.resume}
            </a>
            <a href="#contact" className="btn-secondary">
              <Mail size={16} /> {hero.buttons.contact}
            </a>
          </motion.div>

          <motion.p {...item(5)} className="mt-6 flex items-center justify-center gap-1.5 text-sm text-muted lg:justify-start">
            <MapPin size={14} /> {profile.location}
          </motion.p>
        </div>

        <div className="order-1 lg:order-2">
          <HeroPortrait ready={ready} />
        </div>

        <motion.dl
          className="glass col-span-full order-3 mx-auto mt-8 grid w-full max-w-4xl grid-cols-2 overflow-hidden rounded-3xl sm:grid-cols-4"
          initial={{ opacity: 0, y: 30, rotateX: 30 }}
          animate={ready ? { opacity: 1, y: 0, rotateX: 0 } : {}}
          transition={{ duration: 1, ease, delay: 0.7 }}
          style={{ transformPerspective: 1000 }}
        >
          {stats.map((s, i) => (
            <div key={s.label} className={`hairline px-4 py-4 text-center sm:py-5 ${i % 2 === 1 ? 'border-l' : ''} ${i > 1 ? 'border-t sm:border-t-0' : ''} ${i === 2 ? 'sm:border-l' : ''}`}>
              <dt className="sr-only">{s.label}</dt>
              <dd className="text-gradient text-2xl font-semibold tracking-tight sm:text-3xl">{s.value}</dd>
              <dd className="mt-1 text-[11px] leading-snug text-muted sm:text-xs">{s.label}</dd>
            </div>
          ))}
        </motion.dl>
      </div>
    </section>
  )
}
