import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Moon, Palette, Sun } from 'lucide-react'
import { themes, type ThemeId } from '../data/themes'
import { useTheme } from '../hooks/useTheme'

/** A three-line Swift snippet rendered in a theme's own colours (scoped via data-xc). */
export function ThemeSwatch({ id, className = '' }: { id: ThemeId; className?: string }) {
  return (
    <div data-xc={id} className={`editor overflow-hidden rounded-lg border hairline px-2.5 py-2 font-mono text-[10px] leading-[1.55] ${className}`} aria-hidden>
      <div className="flex gap-1">
        <span className="sx-kw">struct</span>
        <span className="sx-type">App</span>
        <span>{'{'}</span>
      </div>
      <div className="flex gap-1 pl-3">
        <span className="sx-kw">let</span>
        <span>v =</span>
        <span className="sx-str">"4+"</span>
      </div>
      <div className="flex gap-1 pl-3">
        <span className="sx-cmt">// ship it</span>
        <span className="sx-num">✓</span>
      </div>
    </div>
  )
}

/** Grid of theme options — used in the navbar popover and the mobile menu. */
export function ThemeGrid({ onPicked, cols = 'grid-cols-2' }: { onPicked?: () => void; cols?: string }) {
  const { theme, setTheme } = useTheme()
  const pick = (id: ThemeId, e: MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    setTheme(id, { left: r.left, top: r.top, width: r.width, height: r.height })
    onPicked?.()
  }
  return (
    <div role="radiogroup" aria-label="Xcode theme" className={`grid gap-2.5 ${cols}`}>
      {themes.map((t) => {
        const on = t.id === theme
        return (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={(e) => pick(t.id, e)}
            className={`group relative rounded-xl p-1.5 text-left transition ${on ? 'bg-swift-500/10 ring-2 ring-swift-500' : 'ring-1 ring-fg/10 hover:bg-fg/[0.04] hover:ring-fg/20'}`}
          >
            <ThemeSwatch id={t.id} className="transition-transform duration-300 group-hover:-translate-y-0.5" />
            <span className="mt-1.5 flex items-center justify-between gap-1 px-0.5 text-[11.5px] font-medium">
              <span className="flex items-center gap-1 truncate">
                {t.mode === 'dark' ? <Moon size={11} className="shrink-0 text-muted" /> : <Sun size={11} className="shrink-0 text-muted" />}
                <span className="truncate">{t.name}</span>
              </span>
              {on && <Check size={13} className="shrink-0 text-swift-500" />}
            </span>
          </button>
        )
      })}
    </div>
  )
}

/** Navbar button + popover, modelled on Xcode ▸ Settings ▸ Themes. */
export default function ThemePicker() {
  const { meta } = useTheme()
  const [open, setOpen] = useState(false)
  const wrap = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => !wrap.current?.contains(e.target as Node) && setOpen(false)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={wrap} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`flex h-9 items-center gap-1.5 rounded-full px-2.5 text-[13px] font-medium transition hover:bg-fg/[0.07] hover:text-fg ${open ? 'bg-fg/[0.07] text-fg' : 'text-muted'}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`Xcode theme: ${meta.name}. Change theme`}
      >
        <Palette size={17} />
        <span className="hidden lg:inline">{meta.name}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Choose an Xcode theme"
            className="fixed inset-x-3 top-[68px] z-[70] rounded-2xl border hairline bg-bg2/95 p-3 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.5)] backdrop-blur-2xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 sm:w-[340px]"
            style={{ transformPerspective: 900, transformOrigin: 'top right' }}
            initial={{ opacity: 0, rotateX: -18, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, rotateX: 0, y: 0, scale: 1 }}
            exit={{ opacity: 0, rotateX: -12, y: -6, scale: 0.97 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mb-3 flex items-baseline justify-between px-1">
              <p className="text-sm font-semibold tracking-tight">Xcode Themes</p>
              <p className="text-[11px] text-muted">Editor & site colours</p>
            </div>
            <ThemeGrid onPicked={() => setOpen(false)} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
