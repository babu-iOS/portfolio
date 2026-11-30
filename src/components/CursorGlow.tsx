import { motion, useMotionValue, useSpring } from 'framer-motion'
import { useEffect } from 'react'
import { useFinePointer } from './Tilt'

/** Soft light that follows the mouse on desktop. Hidden on touch screens. */
export default function CursorGlow() {
  const fine = useFinePointer()
  const x = useMotionValue(-500)
  const y = useMotionValue(-500)
  const sx = useSpring(x, { stiffness: 120, damping: 20, mass: 0.4 })
  const sy = useSpring(y, { stiffness: 120, damping: 20, mass: 0.4 })

  useEffect(() => {
    if (!fine) return
    const onMove = (e: PointerEvent) => {
      x.set(e.clientX - 210)
      y.set(e.clientY - 210)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [fine, x, y])

  if (!fine) return null
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[-1] h-[420px] w-[420px] rounded-full bg-swift-500/[0.05] blur-[100px]"
      style={{ x: sx, y: sy }}
    />
  )
}
