import { motion } from 'framer-motion'
import { AvatarIntro } from './Avatar'

export default function Loader() {
  return (
    <motion.div
      className="fixed inset-0 z-[200] grid place-items-center bg-bg"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } }}
      role="status"
      aria-label="Loading portfolio"
    >
      <motion.div initial={{ opacity: 0, scale: 0.85, rotateX: 40 }} animate={{ opacity: 1, scale: 1, rotateX: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} style={{ transformPerspective: 600 }}>
        <AvatarIntro size={88} />
      </motion.div>
    </motion.div>
  )
}
