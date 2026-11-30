import { useCallback, useSyncExternalStore } from 'react'
import { THEME_KEY, isThemeId, themeById, type ThemeId } from '../data/themes'

/* A tiny global store so the navbar picker, the Xcode window and the 3D scene all stay in sync. */

const listeners = new Set<() => void>()

function read(): ThemeId {
  const v = document.documentElement.dataset.xc
  return isThemeId(v) ? v : 'default-dark'
}

function subscribe(fn: () => void) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

function commit(id: ThemeId) {
  const root = document.documentElement
  const meta = themeById(id)
  root.dataset.xc = id
  root.classList.toggle('dark', meta.mode === 'dark')
  const bg = getComputedStyle(root).getPropertyValue('--bg').trim().split(/\s+/).join(',')
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', `rgb(${bg})`))
  try {
    localStorage.setItem(THEME_KEY, id)
  } catch {
    /* storage unavailable — the theme still applies for this visit */
  }
  listeners.forEach((l) => l())
  window.dispatchEvent(new CustomEvent('xc-theme', { detail: id }))
}

type VTDocument = Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } }
type Origin = { left: number; top: number; width: number; height: number }

/**
 * Switch theme. When `from` (the clicked element's rect) is given, the new theme
 * launches out of it like an iOS app opening from its icon, while the old page
 * sinks back and blurs.
 */
export function setTheme(id: ThemeId, from?: Origin) {
  if (id === read()) return
  const doc = document as VTDocument
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!doc.startViewTransition || reduce || !from) return commit(id)

  const W = innerWidth
  const H = innerHeight
  const t = Math.max(0, from.top)
  const l = Math.max(0, from.left)
  const r = Math.max(0, W - from.left - from.width)
  const b = Math.max(0, H - from.top - from.height)
  const opts = { duration: 700, easing: 'cubic-bezier(.32,.72,0,1)' }

  doc.startViewTransition(() => commit(id)).ready.then(() => {
    const root = document.documentElement
    root.animate(
      { clipPath: [`inset(${t}px ${r}px ${b}px ${l}px round 18px)`, 'inset(0px 0px 0px 0px round 0px)'] },
      { ...opts, pseudoElement: '::view-transition-new(root)' },
    )
    root.animate(
      { transform: ['scale(1)', 'scale(0.92)'], filter: ['blur(0px) brightness(1)', 'blur(6px) brightness(0.6)'], borderRadius: ['0px', '28px'] },
      { ...opts, pseudoElement: '::view-transition-old(root)' },
    )
  }).catch(() => {})
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, read, () => 'default-dark' as ThemeId)
  const meta = themeById(theme)
  const toggle = useCallback(() => setTheme(meta.mode === 'dark' ? 'default-light' : 'default-dark'), [meta.mode])
  return { theme, meta, setTheme, toggle }
}

// another tab / the embedded iPhone preview: follow theme changes made elsewhere
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === THEME_KEY && isThemeId(e.newValue) && e.newValue !== read()) commit(e.newValue)
  })
}
