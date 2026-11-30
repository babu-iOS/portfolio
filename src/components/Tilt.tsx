import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { useEffect, useState, type PointerEvent, type ReactNode } from 'react'

/** True only for mouse / trackpad users — touch devices skip the tilt. */
export function useFinePointer() {
  const [fine, setFine] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)')
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setFine(mq.matches && !rm.matches)
    update()
    mq.addEventListener('change', update)
    rm.addEventListener('change', update)
    return () => {
      mq.removeEventListener('change', update)
      rm.removeEventListener('change', update)
    }
  }, [])
  return fine
}

/**
 * Wraps content in a 3D card that tilts toward the pointer, with a moving glare.
 * Children can use `[transform:translateZ(..)]` to pop out of the card.
 */
export default function Tilt({ children, className = '', max = 8, glare = true, rounded = 'rounded-[28px]' }: { children: ReactNode; className?: string; max?: number; glare?: boolean; rounded?: string }) {
  const fine = useFinePointer()
  const mx = useMotionValue(0.5)
  const my = useMotionValue(0.5)
  const cfg = { stiffness: 180, damping: 20, mass: 0.6 }
  const rx = useSpring(useTransform(my, [0, 1], [max, -max]), cfg)
  const ry = useSpring(useTransform(mx, [0, 1], [-max, max]), cfg)
  const gx = useTransform(mx, (v) => `${v * 100}%`)
  const gy = useTransform(my, (v) => `${v * 100}%`)
  const glareBg = useMotionTemplate`radial-gradient(520px circle at ${gx} ${gy}, rgba(255,255,255,0.14), transparent 45%)`

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!fine || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width)
    my.set((e.clientY - r.top) / r.height)
  }
  const reset = () => {
    mx.set(0.5)
    my.set(0.5)
  }

  return (
    <div className={`h-full [perspective:1200px] ${className}`}>
      <motion.div
        onPointerMove={onMove}
        onPointerLeave={reset}
        style={fine ? { rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' } : undefined}
        className={`group/tilt relative h-full ${rounded}`}
      >
        {children}
        {glare && fine && (
          <motion.div aria-hidden className={`pointer-events-none absolute inset-0 z-30 ${rounded} opacity-0 mix-blend-overlay transition-opacity duration-500 group-hover/tilt:opacity-100`} style={{ background: glareBg }} />
        )}
      </motion.div>
    </div>
  )
}
