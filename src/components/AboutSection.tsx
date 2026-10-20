import { motion } from 'framer-motion'
import { useAppMode } from '../context/AppMode'
import { aboutParagraphs } from '../data/content'

export default function AboutSection() {
  const { reduceMotion } = useAppMode()

  return (
    <section id="about" className="px-4 md:px-8 mt-14">
      <div className="rounded-2xl border border-white/10 neu-surface p-6 md:p-10 grid md:grid-cols-[200px_1fr] gap-6">
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: reduceMotion ? 0 : undefined }}
          className="flex md:block"
        >
          <img
            src="/hero-presenting.jpg"
            alt="Mahir Puri presenting a project and gesturing toward a slide"
            className="h-32 w-32 md:h-40 md:w-40 rounded-xl object-cover ring-1 ring-white/10 shadow-soft"
            style={{ objectPosition: '50% 25%' }}
            loading="lazy"
          />
        </motion.div>
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: reduceMotion ? 0 : undefined }}
          className="space-y-3"
        >
          <h2 className="text-2xl font-extrabold">About Me</h2>
          {aboutParagraphs.map((text) => (
            <p key={text.slice(0, 24)} className="text-white/80 leading-relaxed max-w-3xl">
              {text}
            </p>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
