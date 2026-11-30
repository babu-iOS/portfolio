/**
 * Xcode-inspired editor themes. Colours live in src/themes.css as CSS variables
 * scoped to `[data-xc="<id>"]`, so any element (the page, or a small preview
 * swatch) can render in any theme just by setting that attribute.
 */
export const themes = [
  { id: 'default-dark', name: 'Default (Dark)', mode: 'dark' },
  { id: 'default-light', name: 'Default (Light)', mode: 'light' },
  { id: 'midnight', name: 'Midnight', mode: 'dark' },
  { id: 'sunset', name: 'Sunset', mode: 'light' },
] as const

export type ThemeId = (typeof themes)[number]['id']
export type ThemeMeta = (typeof themes)[number]

export const THEME_KEY = 'pb-xc-theme'
export const isThemeId = (v: unknown): v is ThemeId => themes.some((t) => t.id === v)
export const themeById = (id: ThemeId) => themes.find((t) => t.id === id) ?? themes[0]
