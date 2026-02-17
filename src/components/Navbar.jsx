'use client'
import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence, useMotionValue, useSpring } from 'framer-motion'

const links = ['Home', 'About Us', 'Contact', 'Products']

function MagneticLink({ children, href, onClick }) {
  const ref = useRef(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const springX = useSpring(x, { stiffness: 250, damping: 20 })
  const springY = useSpring(y, { stiffness: 250, damping: 20 })
  const [hovered, setHovered] = useState(false)

  const handleMouse = (e) => {
    const rect = ref.current.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    x.set((e.clientX - cx) * 0.3)
    y.set((e.clientY - cy) * 0.4)
  }

  const reset = () => {
    x.set(0)
    y.set(0)
    setHovered(false)
  }

  return (
    <motion.a
      ref={ref}
      href={href}
      onClick={onClick}
      onMouseMove={handleMouse}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={reset}
      style={{ x: springX, y: springY }}
      className="relative block py-2 px-1 cursor-pointer select-none"
    >
      {/* Text with letter stagger */}
      <span className="flex overflow-hidden">
        {children.split('').map((char, i) => (
          <motion.span
            key={i}
            className="inline-block text-sm font-medium tracking-wide"
            initial={false}
            animate={{
              y: hovered ? -1 : 0,
              color: hovered ? 'rgba(255,255,255,1)' : 'rgba(255,255,255,0.5)',
            }}
            transition={{
              y: { delay: i * 0.02, duration: 0.3, ease: [0.16, 1, 0.3, 1] },
              color: { delay: i * 0.02, duration: 0.25 },
            }}
          >
            {char}
          </motion.span>
        ))}
      </span>
      <motion.span
        className="absolute bottom-0 left-1/2 h-[1.5px] bg-white rounded-full pointer-events-none"
        style={{ originX: 0.5 }}
        initial={false}
        animate={{
          width: hovered ? '100%' : '0%',
          x: hovered ? '-50%' : '-50%',
          opacity: hovered ? 1 : 0,
          boxShadow: hovered
            ? '0 0 8px rgba(255,255,255,0.6), 0 0 20px rgba(255,255,255,0.2)'
            : '0 0 0px rgba(255,255,255,0)',
        }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      />
      <motion.span
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none"
        initial={false}
        animate={{
          width: hovered ? 60 : 0,
          height: hovered ? 60 : 0,
          opacity: hovered ? 0.06 : 0,
        }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        style={{ background: 'radial-gradient(circle, white 0%, transparent 70%)' }}
      />
    </motion.a>
  )
}
export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      className="fixed top-0 left-0 right-0 px-4 sm:px-6 py-3"
      style={{ zIndex: 100 }}
    >
      <div
        className={`mx-auto max-w-7xl rounded-2xl px-6 sm:px-10 py-4
          flex items-center justify-between
          transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]
          ${scrolled
            ? 'bg-black/50 backdrop-blur-3xl border border-white/[0.08] shadow-[0_10px_40px_rgba(0,0,0,0.6)]'
            : 'bg-black/25 backdrop-blur-xl border border-white/[0.04] shadow-[0_6px_24px_rgba(8,10,15,0.45)]'}
          `}
        style={{ zIndex: 100, WebkitBackdropFilter: 'blur(18px)', backdropFilter: 'blur(18px)' }}
      >
        {/* Logo — scale bounce on hover */}
        <motion.a
          href="#"
          className="text-white text-lg sm:text-xl font-bold tracking-tight select-none relative"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 400, damping: 17 }}
        >
          <span className="relative z-10">
            LOREM<span className="font-light opacity-50">IPSUM</span>
          </span>
          {/* Logo glow on hover */}
          <motion.span
            className="absolute inset-0 rounded-lg pointer-events-none"
            whileHover={{ opacity: 0.08 }}
            initial={{ opacity: 0 }}
            style={{ background: 'radial-gradient(circle, white 0%, transparent 70%)' }}
          />
        </motion.a>
        <ul className="hidden md:flex items-center gap-8">
          {links.map((link) => (
            <li key={link}>
              <MagneticLink href={`#${link.toLowerCase()}`}>
                {link}
              </MagneticLink>
            </li>
          ))}
        </ul>

        <button
          className="md:hidden flex flex-col gap-1.5 p-2 relative"
          aria-label="Menu"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <motion.span
            className="block w-5 h-[1.5px] bg-white/70 origin-center"
            animate={menuOpen
              ? { rotate: 45, y: 4, width: 18 }
              : { rotate: 0, y: 0, width: 20 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          />
          <motion.span
            className="block w-3 h-[1.5px] bg-white/70"
            animate={menuOpen
              ? { opacity: 0, x: 8 }
              : { opacity: 1, x: 0 }}
            transition={{ duration: 0.25 }}
          />
          <motion.span
            className="block w-5 h-[1.5px] bg-white/70 origin-center"
            animate={menuOpen
              ? { rotate: -45, y: -4, width: 18 }
              : { rotate: 0, y: 0, width: 20 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          />
        </button>
      </div>
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden mx-auto max-w-7xl mt-2 rounded-2xl px-6 py-5
                       bg-black/80 backdrop-blur-2xl border border-white/[0.06]"
          >
            <ul className="flex flex-col gap-1">
              {links.map((link, i) => (
                <motion.li
                  key={link}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                >
                  <a
                    href={`#${link.toLowerCase()}`}
                    className="text-sm text-white/60 font-medium tracking-wide
                               transition-colors duration-300 hover:text-white block py-2.5
                               border-b border-white/[0.04] last:border-0"
                    onClick={() => setMenuOpen(false)}
                  >
                    {link}
                  </a>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  )
}
