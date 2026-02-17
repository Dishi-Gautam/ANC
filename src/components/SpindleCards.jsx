import { useEffect, useRef, useState, useCallback } from 'react'
import { motion, useMotionValue, animate } from 'framer-motion'
import Card from './Card'

import pic1 from '../assests/pic1.jpg'
import pic2 from '../assests/pic2.jpg'
import pic3 from '../assests/pic3.jpg'

const profiles = [
  { name: 'An Bohdan',        role: 'Artist',  location: 'Kyiv, Ukraine',       image: pic1 },
  { name: 'Baimba Kamara',    role: 'Curator', location: 'Paris, France',       image: pic2 },
  { name: 'Alberto Balocca',  role: 'Artist',  location: 'Milan, Italy',        image: pic3 },
  { name: 'Thomas Ostern',    role: 'Curator', location: 'Berlin, Germany',     image: pic1 },
  { name: 'Lena Müller',      role: 'Artist',  location: 'Vienna, Austria',     image: pic2 },
  { name: 'Danny Van Elst',   role: 'Artist',  location: 'Antwerp, Belgium',    image: pic3 },
]

export default function SpindleCards() {
  const containerRef = useRef(null)
  const rotationY = useMotionValue(0)
  const animRef = useRef(null)
  const [paused, setPaused] = useState(false)
  const [tiltX, setTiltX] = useState(0)
  const [tiltY, setTiltY] = useState(0)
  const speed = useRef(0.15) 
  const rafId = useRef(null)
  const lastTime = useRef(performance.now())
  const [isMobile, setIsMobile] = useState(false)

  // Detect mobile
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  useEffect(() => {
    if (isMobile) return

    const loop = (now) => {
      const dt = now - lastTime.current
      lastTime.current = now

      if (!paused) {
        const step = speed.current * (dt / 16) // normalise to ~60fps
        rotationY.set(rotationY.get() + step)
      }

      rafId.current = requestAnimationFrame(loop)
    }

    rafId.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(rafId.current)
  }, [paused, rotationY, isMobile])

  // ----- Cursor-based subtle container tilt -----
  const handleMouseMove = useCallback((e) => {
    if (isMobile) return
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    const mx = ((e.clientX - rect.left) / rect.width - 0.5) * 2
    const my = ((e.clientY - rect.top) / rect.height - 0.5) * 2
    setTiltX(my * -6)      // subtle tilt
    setTiltY(mx * 8)
  }, [isMobile])

  const handleMouseLeave = useCallback(() => {
    setTiltX(0)
    setTiltY(0)
  }, [])

  // ----- MOBILE: horizontal swipe cards -----
  if (isMobile) {
    return (
      <section className="relative w-full py-28 overflow-hidden bg-[#0a0a0a]">
        {/* Section label */}
        <h2 className="text-center text-xs font-semibold uppercase tracking-[4px] text-white/25 mb-12">
          Featured Artists
        </h2>

        <div className="flex gap-5 px-6 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-4">
          {profiles.map((p, i) => (
            <motion.div
              key={i}
              className="flex-shrink-0 w-[75vw] max-w-[300px] snap-center"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="rounded-2xl overflow-hidden border border-white/[0.08]
                              bg-black/70 backdrop-blur-xl shadow-[0_8px_40px_rgba(0,0,0,0.6)]
                              flex flex-col h-[420px]">
                <div className="p-5 pb-2">
                  <h3 className="text-lg font-semibold text-white">{p.name}</h3>
                  <span className="text-[10px] uppercase tracking-[2px] text-white/35 font-semibold">{p.role}</span>
                </div>
                <div className="px-5 pb-2">
                  <span className="text-xs text-white/80">{p.role}</span>
                  <span className="block text-[11px] text-white/35">{p.location}</span>
                </div>
                <div className="flex-1 relative overflow-hidden">
                  <img src={p.image} alt={p.name} className="w-full h-full object-cover" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    )
  }

  // ----- DESKTOP: 3D spindle -----
  return (
    <section className="relative w-full min-h-screen flex flex-col items-center justify-center overflow-hidden bg-[#0a0a0a]">
      {/* Section label */}
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        className="text-xs font-semibold uppercase tracking-[4px] text-white/25 mb-16"
      >
        Featured Artists
      </motion.h2>

      {/* 3D Cylinder container */}
      <div
        ref={containerRef}
        className="relative"
        style={{
          perspective: '1200px',
          width: '100%',
          maxWidth: 800,
          height: 500,
        }}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => { setPaused(false); handleMouseLeave() }}
        onMouseMove={handleMouseMove}
      >
        <motion.div
          className="absolute inset-0 flex items-center justify-center"
          style={{
            transformStyle: 'preserve-3d',
            rotateY: rotationY,
            rotateX: tiltX,
          }}
          /* subtle float */
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        >
          {profiles.map((p, i) => (
            <Card
              key={i}
              index={i}
              total={profiles.length}
              name={p.name}
              role={p.role}
              location={p.location}
              image={p.image}
            />
          ))}
        </motion.div>
      </div>

      {/* Ambient glow behind spindle */}
      <div
        className="absolute pointer-events-none"
        style={{
          width: 600,
          height: 600,
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          background: 'radial-gradient(circle, rgba(255,255,255,0.025) 0%, transparent 70%)',
        }}
      />
    </section>
  )
}
