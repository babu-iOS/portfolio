import { motion } from 'framer-motion'

/** Loading screen version: the face reveals from a point while an accent ring draws around it. */
export function AvatarIntro({ size = 96 }: { size?: number }) {
  const r = size / 2 + 8
  const c = 2 * Math.PI * r
  return (
    <div className="relative grid place-items-center" style={{ width: size + 24, height: size + 24 }}>
      <svg width={size + 24} height={size + 24} className="absolute -rotate-90" aria-hidden>
        <circle cx={size / 2 + 12} cy={size / 2 + 12} r={r} fill="none" strokeWidth="2" style={{ stroke: 'rgb(var(--line) / 0.1)' }} />
        <motion.circle
          cx={size / 2 + 12}
          cy={size / 2 + 12}
          r={r}
          fill="none"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: 0 }}
          transition={{ duration: 1, ease: [0.65, 0, 0.35, 1] }}
          style={{ stroke: 'rgb(var(--accent))' }}
        />
      </svg>
      <motion.img
        src="avatar.jpg"
        alt=""
        width={size}
        height={size}
        className="rounded-full object-cover"
        style={{ width: size, height: size }}
        initial={{ clipPath: 'circle(0% at 50% 50%)', scale: 1.25, filter: 'blur(8px)' }}
        animate={{ clipPath: 'circle(50% at 50% 50%)', scale: 1, filter: 'blur(0px)' }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  )
}
