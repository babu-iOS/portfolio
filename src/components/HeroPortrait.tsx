import { lazy, Suspense, useEffect, useState } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from 'framer-motion'
import { siApple, siAppstore, siSwift, siXcode, type SimpleIcon } from 'simple-icons'
import { profile } from '../data/profile'
import { useFinePointer } from './Tilt'
import { ease } from './Reveal'
import TechIcon from './TechIcon'
import { isEmbed } from '../lib/embed'

/**
 * Image-first hero: the photo sits in an organic, slowly morphing shape with a
 * travelling accent rim and a soft glow, surrounded by floating Apple / Swift
 * tool icons that drift at different depths and follow the pointer (parallax).
 */

type Float = { icon: SimpleIcon; mono?: boolean; pos: string; depth: number; dur: number; delay: number; size: 'lg' | 'md' | 'sm' }

// real 3D icons + rings (three.js) load right after first paint; flat icons are the fallback
const OrbitIcons = lazy(() => import('./OrbitIcons'))

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')))
  } catch {
    return false
  }
}

const floats: Float[] = [
  { icon: siApple, mono: true, pos: 'left-[6%] top-[8%]', depth: 1.2, dur: 6.5, delay: 0, size: 'md' },
  { icon: siSwift, pos: 'right-[6%] top-[8%]', depth: 1.5, dur: 7.5, delay: 0.6, size: 'md' },
  { icon: siXcode, pos: 'left-[6%] bottom-[8%]', depth: 1.0, dur: 8, delay: 1.2, size: 'md' },
  { icon: siAppstore, pos: 'right-[6%] bottom-[8%]', depth: 1.3, dur: 6.8, delay: 0.3, size: 'md' },
]

const tile = { lg: 'h-14 w-14 sm:h-[68px] sm:w-[68px] rounded-[20px]', md: 'h-12 w-12 sm:h-[58px] sm:w-[58px] rounded-[17px]', sm: 'h-11 w-11 sm:h-[50px] sm:w-[50px] rounded-[14px]' }
const glyph = { lg: 32, md: 27, sm: 23 }

function FloatingIcon({ f, i, ready, mx, my }: { f: Float; i: number; ready: boolean; mx: MotionValue<number>; my: MotionValue<number> }) {
  const reduce = useReducedMotion() || isEmbed
  const x = useTransform(mx, [-1, 1], [-14 * f.depth, 14 * f.depth])
  const y = useTransform(my, [-1, 1], [-14 * f.depth, 14 * f.depth])
  return (
    <motion.div className={`absolute z-20 ${f.pos}`} style={{ x, y }}>
      <motion.div
        initial={{ opacity: 0, scale: 0.4, rotate: -20 }}
        animate={ready ? { opacity: 1, scale: 1, rotate: 0 } : {}}
        transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.9 + i * 0.1 }}
      >
        <motion.div
          className={`liquid grid place-items-center text-fg ${tile[f.size]}`}
          animate={reduce ? undefined : { y: [0, -10, 0], rotate: [0, i % 2 ? 6 : -6, 0] }}
          transition={{ duration: f.dur, repeat: Infinity, ease: 'easeInOut', delay: f.delay }}
          title={f.icon.title}
        >
          <TechIcon icon={f.icon} mono={f.mono} size={glyph[f.size]} />
        </motion.div>
      </motion.div>
    </motion.div>
  )
}

export default function HeroPortrait({ ready }: { ready: boolean }) {
  const reduce = useReducedMotion() || isEmbed
  const fine = useFinePointer() && !isEmbed
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const cfg = { stiffness: 120, damping: 18 }
  const smx = useSpring(mx, cfg)
  const smy = useSpring(my, cfg)
  const rotY = useTransform(smx, [-1, 1], [-8, 8])
  const rotX = useTransform(smy, [-1, 1], [6, -6])
  const [gl, setGl] = useState<boolean | null>(null)
  useEffect(() => setGl(!isEmbed && hasWebGL()), [])

  return (
    <div
      className="relative mx-auto aspect-square w-full max-w-[460px]"
      onPointerMove={(e) => {
        if (!fine) return
        const r = e.currentTarget.getBoundingClientRect()
        mx.set(((e.clientX - r.left) / r.width) * 2 - 1)
        my.set(((e.clientY - r.top) / r.height) * 2 - 1)
      }}
      onPointerLeave={() => {
        mx.set(0)
        my.set(0)
      }}
    >
      {/* glow: two drifting colour pools behind the photo */}
      <motion.div
        className="organic pointer-events-none absolute inset-[14%] -z-10 bg-swift-500/30 blur-[80px]"
        animate={reduce ? undefined : { scale: [1, 1.12, 1], opacity: [0.75, 1, 0.75] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden
      />

      {/* AirDrop-style ripples: same organic shape as the photo, growing outward and fading */}
      <div className="pointer-events-none absolute inset-[11%] -z-0" aria-hidden>
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="organic absolute inset-0 border-[1.5px] border-swift-500/80 bg-swift-500/[0.04]"
            initial={{ scale: 1, opacity: 0 }}
            animate={ready && !reduce ? { scale: [1, 1.3], opacity: [0.9, 0] } : {}}
            transition={{ duration: 7, repeat: Infinity, ease: [0.25, 0.1, 0.25, 1], delay: 1.2 + i * 2.33 }}
          />
        ))}
      </div>

      {/* the photo in an organic shape */}
      <div className="absolute inset-[11%] [perspective:1200px]">
        <motion.div
          className="h-full w-full"
          style={fine && !reduce ? { rotateX: rotX, rotateY: rotY } : undefined}
          initial={{ opacity: 0, scale: 0.82, filter: 'blur(16px)' }}
          animate={ready ? { opacity: 1, scale: 1, filter: 'blur(0px)' } : {}}
          transition={{ duration: 1.3, ease, delay: 0.15 }}
        >
          <div className="organic relative h-full w-full overflow-hidden shadow-[0_0_50px_-12px_rgb(var(--accent)/0.45),0_40px_90px_-30px_rgba(0,0,0,0.6)] ring-1 ring-fg/10">
            {/* travelling accent rim */}
            <div className="organic relative h-full w-full overflow-hidden bg-black">
              <img
                src={profile.photoFallback}
                alt={`Portrait of ${profile.name}`}
                width={800}
                height={800}
                {...{ fetchpriority: 'high' }}
                decoding="async"
                draggable={false}
                className="h-full w-full object-cover object-[50%_40%] [filter:contrast(1.04)_saturate(0.95)]"
              />
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_80%_100%,rgb(var(--accent)/0.25),transparent_55%),linear-gradient(155deg,rgba(255,255,255,0.10),transparent_40%)]" aria-hidden />
            </div>
          </div>
        </motion.div>
      </div>

      {gl === false &&
        floats.map((f, i) => <FloatingIcon key={f.icon.slug} f={f} i={i} ready={ready} mx={smx} my={smy} />)}

      {gl && ready && (
        <motion.div
          className="pointer-events-none absolute -inset-[8%] z-20"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, ease, delay: 0.6 }}
        >
          <Suspense fallback={null}>
            <OrbitIcons />
          </Suspense>
        </motion.div>
      )}
    </div>
  )
}
