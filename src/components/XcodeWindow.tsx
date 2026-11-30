import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react'
import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { BatteryFull, CheckCircle2, ChevronRight, FileCode2, Folder, Hammer, Image, Play, Signal, Smartphone, Square, Wifi } from 'lucide-react'
import { isEmbed } from '../lib/embed'
import { xcode } from '../data/profile'
import { tokenizeLine } from '../lib/swiftHighlight'
import { themes, type ThemeId } from '../data/themes'
import { useTheme } from '../hooks/useTheme'
import SectionHeading from './SectionHeading'
import Tilt from './Tilt'
import Reveal from './Reveal'

const CODE = xcode.code.join('\n')

const LINES = CODE.split('\n').map(tokenizeLine)
const TOTAL = CODE.length

const files = xcode.files.map((name, i) => ({ name, icon: name.endsWith('.swift') ? FileCode2 : Image, active: i === 0 }))

/** Renders the snippet up to `typed` characters, with an Xcode-style caret. */
function Editor({ typed }: { typed: number }) {
  let budget = typed
  let caretLine = LINES.length - 1
  const rows = LINES.map((tokens, li) => {
    const lineLen = tokens.reduce((n, t) => n + t.text.length, 0)
    const visible = Math.max(0, Math.min(lineLen, budget))
    const done = budget > lineLen
    if (!done && budget >= 0 && caretLine === LINES.length - 1 && typed < TOTAL) caretLine = li
    budget -= lineLen + 1
    let left = visible
    const parts = tokens.flatMap((t, ti) => {
      if (left <= 0) return []
      const text = t.text.slice(0, left)
      left -= t.text.length
      return [
        <span key={ti} className={`sx-${t.kind}`}>
          {text}
        </span>,
      ]
    })
    return { parts, li }
  })

  return (
    <div className="editor relative min-w-0 overflow-x-auto scrollbar-none py-3 font-mono text-[11px] leading-[1.75] min-[400px]:text-[12px] sm:text-[13px]">
      {rows.map(({ parts, li }) => (
        <div key={li} className={`flex whitespace-pre pr-6 ${li === caretLine ? 'bg-sx-cur' : ''}`}>
          <span className="sticky left-0 z-10 w-9 shrink-0 select-none bg-inherit pr-3 text-right text-sx-gutter sm:w-12 sm:pr-4" style={{ background: li === caretLine ? 'rgb(var(--sx-cur))' : 'rgb(var(--sx-bg))' }}>
            {li + 1}
          </span>
          <span>
            {parts}
            {li === caretLine && <span className="caret ml-px" aria-hidden />}
          </span>
        </div>
      ))}
    </div>
  )
}

/** Xcode SwiftUI-style canvas: an iPhone rendering a mini version of this portfolio in the active theme. */
const PHONE_W = 390 // the page renders at a real iPhone width, then is scaled down

function Building() {
  return (
    <div className="grid h-full place-items-center">
      <div className="flex flex-col items-center gap-2 text-[10px] text-muted">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-fg/15 border-t-swift-500" />
        Building…
      </div>
    </div>
  )
}

/** The real portfolio at phone width, scaled into the device screen — frozen (no motion, scroll or taps). */
function LivePreview() {
  const box = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // the copy inside the iPhone must not embed itself again
  if (isEmbed)
    return (
      <div className="grid h-full place-items-center text-[10px] text-muted">
        <Smartphone size={18} />
      </div>
    )

  const k = size.w / PHONE_W
  return (
    <div ref={box} className="relative h-full w-full overflow-hidden">
      {!loaded && <Building />}
      {size.w > 0 && (
        <iframe
          title="Preview of this portfolio on iPhone"
          src={`${window.location.pathname}?embed=1`}
          loading="lazy"
          scrolling="no"
          tabIndex={-1}
          aria-hidden
          onLoad={() => setLoaded(true)}
          className="pointer-events-none absolute left-0 top-0 origin-top-left border-0 transition-opacity duration-500"
          style={{ width: PHONE_W, height: size.h / k, transform: `scale(${k})`, opacity: loaded ? 1 : 0 }}
        />
      )}
    </div>
  )
}

function Canvas({ done, className = '' }: { done: boolean; className?: string }) {
  return (
    <div className={`flex-col items-center gap-3 bg-bg2 px-4 py-4 ${className}`}>
      <div className="flex w-full items-center justify-between text-[11px] text-muted">
        <span className="flex items-center gap-1.5 font-medium text-fg">
          <span className={`h-1.5 w-1.5 rounded-full ${done ? 'bg-emerald-500' : 'animate-pulse bg-amber-400'}`} /> Preview
        </span>
        <span className="flex items-center gap-1">
          <Smartphone size={12} /> iPhone 17 Pro
        </span>
      </div>

      {/* device */}
      <div className="relative w-[210px] rounded-[42px] bg-[#0b0b0d] p-[7px] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)] ring-1 ring-white/10 sm:w-[224px]">
        <span className="absolute -left-[3px] top-[96px] h-12 w-[3px] rounded-l bg-[#2a2a2e]" aria-hidden />
        <span className="absolute -right-[3px] top-[120px] h-16 w-[3px] rounded-r bg-[#2a2a2e]" aria-hidden />
        <div className="relative aspect-[9/19.5] overflow-hidden rounded-[35px] bg-bg">
          {/* status bar + dynamic island */}
          <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-6 pt-[11px] text-[9px] font-semibold">
            <span>9:41</span>
            <span className="flex items-center gap-1">
              <Signal size={9} /> <Wifi size={9} /> <BatteryFull size={11} />
            </span>
          </div>
          <div className="absolute left-1/2 top-[8px] z-30 h-[18px] w-[64px] -translate-x-1/2 rounded-full bg-black" aria-hidden />

          <div className="absolute inset-x-0 bottom-0 top-[30px]">{done ? <LivePreview /> : <Building />}</div>
        </div>
      </div>

      <p className="text-[10.5px] text-muted">{done ? 'Preview · iPhone 17 Pro' : 'Preparing preview'}</p>
    </div>
  )
}

function ThemePills() {
  const { theme, setTheme } = useTheme()
  const pick = (id: ThemeId, e: MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    setTheme(id, { left: r.left, top: r.top, width: r.width, height: r.height })
  }
  return (
    <div className="mt-8 flex flex-col items-center gap-3">
      <p className="text-xs font-medium text-muted">{xcode.themeHint}</p>
      <div role="radiogroup" aria-label="Xcode theme" className="-mx-5 flex max-w-[100vw] gap-2 overflow-x-auto scrollbar-none px-5 pb-1 sm:mx-0 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0">
        {themes.map((t) => {
          const on = t.id === theme
          return (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={(e) => pick(t.id, e)}
              className={`flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-[13px] font-medium transition ${on ? 'border-swift-500 bg-swift-500/10 text-fg' : 'hairline text-muted hover:bg-fg/[0.05] hover:text-fg'}`}
            >
              <span data-xc={t.id} className="editor flex h-4 w-4 overflow-hidden rounded-full ring-1 ring-fg/15" aria-hidden>
                <span className="h-full w-1/2" style={{ background: 'rgb(var(--sx-kw))' }} />
                <span className="h-full w-1/2" style={{ background: 'rgb(var(--sx-type))' }} />
              </span>
              {t.name}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default function XcodeWindow() {
  const { meta } = useTheme()
  const reduce = useReducedMotion()
  const stage = useRef<HTMLDivElement>(null)
  const inView = useInView(stage, { once: true, margin: '-120px' })
  const [typed, setTyped] = useState(0)

  const { scrollYProgress } = useScroll({ target: stage, offset: ['start end', 'center center'] })
  const rotateX = useTransform(scrollYProgress, [0, 1], [32, 0])
  const scale = useTransform(scrollYProgress, [0, 1], [0.86, 1])
  const y = useTransform(scrollYProgress, [0, 1], [80, 0])
  const badgeZ = useTransform(scrollYProgress, [0.5, 1], [0, 1])

  useEffect(() => {
    if (!inView) return
    if (reduce) return setTyped(TOTAL)
    let raf = 0
    const start = performance.now()
    const dur = 3600
    const tick = (now: number) => {
      const p = Math.min((now - start) / dur, 1)
      setTyped(Math.round(TOTAL * p))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [inView, reduce])

  const done = typed >= TOTAL
  const caret = useMemo(() => {
    const before = CODE.slice(0, typed).split('\n')
    return { line: before.length, col: before[before.length - 1].length + 1 }
  }, [typed])

  return (
    <section id="xcode" className="relative overflow-hidden py-10 sm:py-14 lg:py-16">
      <div className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[520px] w-[900px] max-w-[160vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-swift-500/[0.07] blur-[120px]" aria-hidden />
      <div className="container-x">
        <SectionHeading align="center" eyebrow={xcode.eyebrow} title={xcode.title} subtitle={xcode.subtitle} />

        <div ref={stage} className="mt-8 [perspective:1400px] sm:mt-10">
          <motion.div style={reduce ? undefined : { rotateX, scale, y, transformOrigin: '50% 0%' }} className="relative mx-auto max-w-6xl">
            <Tilt max={4} rounded="rounded-2xl" glare={false}>
              <div className="relative overflow-hidden rounded-2xl border hairline bg-bg2 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.55)] [transform-style:preserve-3d]">
                {/* toolbar */}
                <div className="flex h-11 items-center gap-3 border-b hairline bg-bg2 px-3 sm:h-12 sm:px-4">
                  <div className="flex shrink-0 gap-1.5" aria-hidden>
                    <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
                    <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
                    <span className="h-3 w-3 rounded-full bg-[#28c840]" />
                  </div>
                  <div className="hidden items-center gap-1 text-muted sm:flex" aria-hidden>
                    <Play size={15} className="fill-current" />
                    <Square size={13} className="ml-2 fill-current opacity-60" />
                  </div>
                  <div className="flex min-w-0 flex-1 items-center justify-center">
                    <div className="flex min-w-0 items-center gap-1.5 rounded-md bg-fg/[0.06] px-2.5 py-1 text-[11.5px] text-muted sm:text-xs">
                      <Hammer size={12} className="shrink-0 text-swift-500" />
                      <span className="truncate font-medium text-fg">Portfolio</span>
                      <ChevronRight size={12} className="shrink-0" />
                      <span className="truncate">iPhone 17 Pro</span>
                    </div>
                  </div>
                  <div className={`flex shrink-0 items-center gap-1.5 text-[11.5px] transition-opacity duration-500 sm:text-xs ${done ? 'opacity-100' : 'opacity-40'}`}>
                    <CheckCircle2 size={14} className="text-emerald-500" />
                    <span className="hidden text-muted md:inline">{done ? 'Build Succeeded' : 'Building…'}</span>
                  </div>
                </div>

                <div className="flex">
                  {/* navigator */}
                  <nav className="hidden w-[200px] shrink-0 border-r hairline bg-bg2 py-3 text-[12.5px] md:block" aria-label="Project files (decorative)">
                    <p className="flex items-center gap-1.5 px-3 pb-1.5 font-semibold">
                      <Folder size={14} className="text-swift-500" /> Portfolio
                    </p>
                    <ul className="space-y-0.5 px-2">
                      {files.map((f) => (
                        <li key={f.name} className={`flex items-center gap-1.5 rounded-md py-1 pl-5 pr-2 ${f.active ? 'bg-swift-500 text-white' : 'text-muted'}`}>
                          <f.icon size={13} className={f.active ? '' : 'text-swift-500'} />
                          <span className="truncate">{f.name}</span>
                        </li>
                      ))}
                    </ul>
                  </nav>

                  {/* editor */}
                  <div className="min-w-0 flex-1">
                    <div className="flex h-9 items-end gap-px border-b hairline bg-bg2 px-2 text-[12px]">
                      <span className="editor flex items-center gap-1.5 rounded-t-md border-x border-t hairline px-3 py-1.5 font-medium">
                        <FileCode2 size={13} className="text-swift-500" /> {xcode.fileName}
                      </span>
                      <span className="hidden items-center gap-1.5 px-3 py-1.5 text-muted sm:flex">
                        <FileCode2 size={13} /> {xcode.files[1]}
                      </span>
                    </div>
                    <Editor typed={typed} />
                  </div>

                  <Canvas done={done} className="hidden w-[280px] shrink-0 border-l hairline lg:flex" />
                </div>
                <Canvas done={done} className="flex border-t hairline lg:hidden" />

                {/* status bar */}
                <div className="flex h-7 items-center justify-between gap-3 border-t hairline bg-bg2 px-3 font-mono text-[10.5px] text-muted sm:px-4 sm:text-[11px]">
                  <span>
                    Line {caret.line}, Col {caret.col}
                  </span>
                  <span className="truncate">Swift · {meta.name}</span>
                </div>
              </div>
            </Tilt>

            {/* floating 3D callouts */}
            <motion.div
              className="glass absolute -right-2 -top-5 hidden items-center gap-2 rounded-2xl px-3.5 py-2.5 text-xs font-medium shadow-glow sm:flex lg:-right-8"
              style={reduce ? undefined : { opacity: badgeZ, scale: badgeZ }}
              animate={done ? { y: [0, -6, 0] } : {}}
              transition={{ y: { duration: 4, repeat: Infinity, ease: 'easeInOut' } }}
            >
              <CheckCircle2 size={15} className="text-emerald-500" /> {xcode.badges[0]}
            </motion.div>
            <motion.div
              className="glass absolute -bottom-5 -left-2 hidden items-center gap-2 rounded-2xl px-3.5 py-2.5 font-mono text-xs shadow-glow sm:flex lg:-left-8"
              style={reduce ? undefined : { opacity: badgeZ, scale: badgeZ }}
              animate={done ? { y: [0, 6, 0] } : {}}
              transition={{ y: { duration: 4.6, repeat: Infinity, ease: 'easeInOut', delay: 0.6 } }}
            >
              <span className="sx-attr">{xcode.badges[1].split(' · ')[0]}</span> <span className="text-muted">· {xcode.badges[1].split(' · ').slice(1).join(' · ')}</span>
            </motion.div>
          </motion.div>
        </div>

        <Reveal>
          <ThemePills />
        </Reveal>
      </div>
    </section>
  )
}
