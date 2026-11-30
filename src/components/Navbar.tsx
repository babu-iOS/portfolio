import { useEffect, useState, type MouseEvent } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from 'framer-motion'
import { Download } from 'lucide-react'
import { nav, profile } from '../data/profile'
import ThemePicker from './ThemePicker'
import { useActiveSection } from '../hooks/useActiveSection'

const ids = nav.map((n) => n.id)
const spring = { type: 'spring', stiffness: 420, damping: 34 } as const

/** Hide when scrolling down, show when scrolling up (or near the top). */
function useHideOnScroll() {
  const { scrollY } = useScroll()
  const [hidden, setHidden] = useState(false)
  const [compact, setCompact] = useState(false)
  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0
    setCompact(y > 24)
    if (y < 120) setHidden(false)
    else if (y > prev + 6) setHidden(true)
    else if (y < prev - 6) setHidden(false)
  })
  return { hidden, compact }
}

/** Desktop: one centred floating glass capsule. */
function Dock({ active }: { active: string }) {
  const { hidden, compact } = useHideOnScroll()
  const [hover, setHover] = useState<string | null>(null)
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 })

  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-50 hidden justify-center md:flex">
    <motion.nav
      aria-label="Primary"
      className="liquid pointer-events-auto relative flex items-center gap-1 rounded-full p-1.5"
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: hidden ? -90 : 0, opacity: hidden ? 0 : 1, scale: compact ? 0.97 : 1 }}
      transition={spring}
    >
      <a href="#top" className="mr-1 rounded-full px-3.5 py-2 text-[14px] font-semibold tracking-tight transition-colors hover:text-swift-500" aria-label={`${profile.name} — back to top`}>
        {profile.name.split(' ').slice(0, 2).join(' ')}
      </a>
      <span className="mr-1 h-6 w-px bg-fg/10" aria-hidden />

      <ul className="flex items-center" onMouseLeave={() => setHover(null)}>
        {nav.map((n) => {
          const on = active === n.id
          return (
            <li key={n.id} className="relative">
              <a
                href={`#${n.id}`}
                onMouseEnter={() => setHover(n.id)}
                onFocus={() => setHover(n.id)}
                className={`relative z-10 block rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors lg:px-4 ${on ? 'text-fg' : 'text-muted hover:text-fg'}`}
                aria-current={on ? 'true' : undefined}
              >
                {n.label}
              </a>
              {hover === n.id && <motion.span layoutId="dock-hover" className="absolute inset-0 rounded-full bg-fg/[0.06]" transition={spring} />}
              {on && <motion.span layoutId="dock-active" className="absolute inset-0 rounded-full bg-fg/[0.08] ring-1 ring-fg/10" transition={spring} />}
            </li>
          )
        })}
      </ul>

      <span className="mx-1 h-6 w-px bg-fg/10" aria-hidden />
      <ThemePicker />
      <a href={profile.resume} download className="btn-primary !px-4 !py-2 text-[13px]">
        <Download size={14} /> Résumé
      </a>

      {/* scroll progress, tucked along the capsule's bottom edge */}
      <motion.span className="pointer-events-none absolute inset-x-6 bottom-0 h-[2px] origin-left rounded-full bg-swift-500/70" style={{ scaleX: progress }} aria-hidden />
    </motion.nav>
    </div>
  )
}

/** Phones: Apple.com-style global nav — thin translucent bar, morphing menu icon, full-screen drop-down. */
function MobileNav({ active }: { active: string }) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  // close first, unlock scrolling, then glide to the section
  const go = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault()
    setOpen(false)
    document.body.style.overflow = ''
    requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      history.replaceState(null, '', `#${id}`)
    })
  }

  const line = 'absolute left-1/2 h-[1.5px] w-[17px] -translate-x-1/2 rounded-full bg-fg'

  return (
    <header className="md:hidden">
      <div className={`fixed inset-x-0 top-0 z-[60] h-12 transition-colors duration-300 ${open ? 'bg-bg' : 'border-b hairline bg-bg/75 backdrop-blur-xl backdrop-saturate-150'}`}>
        <div className="flex h-full items-center justify-between px-4">
          <a href="#top" onClick={() => setOpen(false)} className="flex items-center" aria-label={`${profile.name} — back to top`}>
            <span className="text-[16px] font-semibold tracking-tight">
              {profile.name.split(' ').slice(0, 2).join(' ')}
            </span>
          </a>
          <div className="flex items-center gap-1">
            <ThemePicker />
            <button type="button" onClick={() => setOpen((o) => !o)} className="relative h-9 w-9 rounded-full" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>
              <motion.span className={line} initial={false} animate={open ? { top: '50%', rotate: 45, y: '-50%' } : { top: '40%', rotate: 0, y: '-50%' }} transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }} />
              <motion.span className={line} initial={false} animate={open ? { top: '50%', rotate: -45, y: '-50%' } : { top: '60%', rotate: 0, y: '-50%' }} transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }} />
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-x-0 bottom-0 top-12 z-[55] overflow-y-auto bg-bg"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)', transition: { duration: 0.35, ease: [0.4, 0, 0.2, 1], delay: 0.1 } }}
            transition={{ duration: 0.45, ease: [0.4, 0, 0.2, 1] }}
          >
            <ul className="px-8 pt-6">
              {nav.map((n, i) => (
                <motion.li
                  key={n.id}
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0, transition: { delay: 0.12 + i * 0.035, duration: 0.3 } }}
                  exit={{ opacity: 0, transition: { duration: 0.12 } }}
                >
                  <a
                    href={`#${n.id}`}
                    onClick={(e) => go(e, n.id)}
                    aria-current={active === n.id ? 'true' : undefined}
                    className={`block py-2 text-[28px] font-semibold leading-tight tracking-tight transition-colors ${active === n.id ? 'text-fg' : 'text-fg/80 hover:text-fg'}`}
                  >
                    {n.label}
                  </a>
                </motion.li>
              ))}
            </ul>
            <motion.div
              className="mt-8 px-8 pb-10"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0, transition: { delay: 0.12 + nav.length * 0.035, duration: 0.3 } }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
            >
              <p className="text-xs font-medium text-muted">Get in touch</p>
              <a href={`mailto:${profile.email}`} className="mt-2 block text-[17px] font-medium text-fg/80">{profile.email}</a>
              <a href={profile.resume} download className="mt-1 block text-[17px] font-medium text-swift-500">Download résumé ↓</a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

export default function Navbar() {
  const active = useActiveSection(ids)
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return (
    <AnimatePresence>
      {mounted && (
        <>
          <Dock active={active} />
          <MobileNav active={active} />
        </>
      )}
    </AnimatePresence>
  )
}
