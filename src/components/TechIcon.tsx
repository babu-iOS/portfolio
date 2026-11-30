import type { SimpleIcon } from 'simple-icons'

/** Renders a Simple Icons brand mark. `mono` icons (Apple, GitHub) use the text colour so they work in every theme. */
export default function TechIcon({ icon, size = 24, mono = false, className = '' }: { icon: SimpleIcon; size?: number; mono?: boolean; className?: string }) {
  return (
    <svg role="img" viewBox="0 0 24 24" width={size} height={size} className={className} aria-label={icon.title}>
      <path d={icon.path} fill={mono ? 'currentColor' : `#${icon.hex}`} />
    </svg>
  )
}
