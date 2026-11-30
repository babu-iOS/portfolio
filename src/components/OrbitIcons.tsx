import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Float, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { siApple, siAppstore, siSwift, siXcode, type SimpleIcon } from 'simple-icons'

/**
 * Transparent three.js layer that sits over the hero photo: real 3D app icons
 * (Swift, Apple, Xcode, App Store) at its four corners. Turns with the pointer.
 */

/* ---------- geometry helpers ---------- */

function roundedShape(w: number, h: number, r: number) {
  const s = new THREE.Shape()
  const x = -w / 2
  const y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + h - r)
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  s.lineTo(x + r, y + h)
  s.quadraticCurveTo(x, y + h, x, y + h - r)
  s.lineTo(x, y + r)
  s.quadraticCurveTo(x, y, x + r, y)
  return s
}

/** Flat rounded rectangle with 0..1 UVs (ShapeGeometry UVs are in shape units). */
function roundedPlane(w: number, h: number, r: number) {
  const g = new THREE.ShapeGeometry(roundedShape(w, h, r), 16)
  const pos = g.attributes.position
  const uv: number[] = []
  for (let i = 0; i < pos.count; i++) uv.push((pos.getX(i) + w / 2) / w, (pos.getY(i) + h / 2) / h)
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  return g
}

/** Rounded slab with bevelled edges, centred on the origin. */
function roundedSlab(w: number, h: number, d: number, r: number, bevel: number) {
  const g = new THREE.ExtrudeGeometry(roundedShape(w - bevel * 2, h - bevel * 2, Math.max(r - bevel, 0.001)), {
    depth: Math.max(d - bevel * 2, 0.001),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 8,
    curveSegments: 28,
  })
  g.center()
  return g
}

/* ---------- palette from the active Xcode theme ---------- */

type Palette = { accent: string; a1: string; a3: string; a4: string; dark: boolean }

function readPalette(): Palette {
  const css = getComputedStyle(document.documentElement)
  const hex = (name: string) =>
    '#' + css.getPropertyValue(name).trim().split(/\s+/).map((n) => Number(n).toString(16).padStart(2, '0')).join('')
  return { accent: hex('--accent'), a1: hex('--a1'), a3: hex('--a3'), a4: hex('--a4'), dark: document.documentElement.classList.contains('dark') }
}

function usePalette() {
  const [p, setP] = useState(readPalette)
  useEffect(() => {
    const f = () => setP(readPalette())
    window.addEventListener('xc-theme', f)
    return () => window.removeEventListener('xc-theme', f)
  }, [])
  return p
}

/* ---------- 3D app icons (Simple Icons glyph on a brand gradient) ---------- */

type Brand = { icon: SimpleIcon; a: string; b: string }

const BRANDS: Record<string, Brand> = {
  swift: { icon: siSwift, a: '#F88A36', b: '#E4402A' },
  xcode: { icon: siXcode, a: '#4FB2FF', b: '#1470E0' },
  apple: { icon: siApple, a: '#3a3a40', b: '#0d0d10' },
  appstore: { icon: siAppstore, a: '#2BC9FF', b: '#0D7DF0' },
}

function useIconTexture({ icon, a, b }: Brand) {
  const tex = useMemo(() => {
    const S = 512
    const c = document.createElement('canvas')
    c.width = c.height = S
    const ctx = c.getContext('2d')!
    const g = ctx.createLinearGradient(0, 0, 0, S)
    g.addColorStop(0, a)
    g.addColorStop(1, b)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, S, S)
    // soft top highlight, like an iOS app icon
    const hi = ctx.createRadialGradient(S * 0.3, 0, 0, S * 0.3, 0, S)
    hi.addColorStop(0, 'rgba(255,255,255,0.28)')
    hi.addColorStop(0.6, 'rgba(255,255,255,0)')
    ctx.fillStyle = hi
    ctx.fillRect(0, 0, S, S)
    // glyph
    const k = (S * 0.56) / 24
    ctx.save()
    ctx.translate((S - 24 * k) / 2, (S - 24 * k) / 2)
    ctx.scale(k, k)
    ctx.shadowColor = 'rgba(0,0,0,0.25)'
    ctx.shadowBlur = 0.6
    ctx.shadowOffsetY = 0.25
    ctx.fillStyle = '#ffffff'
    ctx.fill(new Path2D(icon.path))
    ctx.restore()
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    return t
  }, [icon, a, b])
  useEffect(() => () => tex.dispose(), [tex])
  return tex
}

function AppIcon({ brand, position, rotation, size = 0.62, speed = 1.6 }: { brand: Brand; position: [number, number, number]; rotation: [number, number, number]; size?: number; speed?: number }) {
  const tex = useIconTexture(brand)
  const depth = size * 0.18
  const slab = useMemo(() => roundedSlab(size, size, depth, size * 0.23, size * 0.04), [size, depth])
  const face = useMemo(() => roundedPlane(size - size * 0.03, size - size * 0.03, size * 0.21), [size])
  return (
    <Float speed={speed} rotationIntensity={0.7} floatIntensity={1.1}>
      <group position={position} rotation={rotation}>
        <mesh geometry={slab} castShadow>
          <meshPhysicalMaterial color={brand.b} metalness={0.15} roughness={0.3} clearcoat={1} clearcoatRoughness={0.1} />
        </mesh>
        <mesh geometry={face} position={[0, 0, depth / 2 + 0.002]}>
          <meshBasicMaterial map={tex} toneMapped={false} />
        </mesh>
      </group>
    </Float>
  )
}

/* ---------- pointer rig (window-level, the canvas itself ignores the mouse) ---------- */

function Rig({ children, target }: { children: React.ReactNode; target: React.RefObject<HTMLDivElement> }) {
  const group = useRef<THREE.Group>(null)
  const ptr = useRef({ x: 0, y: 0, fine: false })

  useEffect(() => {
    ptr.current.fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const onMove = (e: PointerEvent) => {
      const r = target.current?.getBoundingClientRect()
      if (!r) return
      ptr.current.x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1))
      ptr.current.y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1))
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [target])

  useFrame((state, dt) => {
    const g = group.current
    if (!g) return
    const t = state.clock.elapsedTime
    const px = ptr.current.fine ? ptr.current.x : Math.sin(t * 0.5) * 0.5
    const py = ptr.current.fine ? ptr.current.y : Math.cos(t * 0.4) * 0.3
    const k = 1 - Math.pow(0.003, dt)
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, px * 0.35, k)
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, py * 0.25, k)
  })
  return <group ref={group}>{children}</group>
}

export default function OrbitIcons() {
  const wrap = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)
  const p = usePalette()

  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '50px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={wrap} className="h-full w-full">
      <Canvas
        frameloop={visible ? 'always' : 'never'}
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 7.2], fov: 38 }}
        gl={{ antialias: true, alpha: true }}
        style={{ pointerEvents: 'none' }}
        aria-hidden
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[3, 5, 4]} intensity={1.5} />
        <pointLight position={[-4, -2, 3]} intensity={12} color={p.accent} />
        <Rig target={wrap}>
          <AppIcon brand={BRANDS.swift} position={[1.5, 1.45, 0.5]} rotation={[0.1, -0.45, 0.1]} size={0.56} />
          <AppIcon brand={BRANDS.apple} position={[-1.5, 1.45, 0.5]} rotation={[0.15, 0.45, -0.1]} size={0.5} />
          <AppIcon brand={BRANDS.xcode} position={[-1.5, -1.45, 0.5]} rotation={[-0.1, 0.45, 0.08]} size={0.5} />
          <AppIcon brand={BRANDS.appstore} position={[1.5, -1.45, 0.5]} rotation={[-0.15, -0.45, -0.08]} size={0.5} />
        </Rig>
        <Environment resolution={128}>
          <Lightformer intensity={2.2} position={[0, 4, -6]} scale={[10, 4, 1]} color="#ffffff" />
          <Lightformer intensity={1.4} position={[-5, 1, 2]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} color={p.accent} />
          <Lightformer form="ring" intensity={1.6} position={[0, 0, 6]} scale={3} color="#ffffff" />
        </Environment>
      </Canvas>
    </div>
  )
}
