import { useState, useEffect, useRef, useCallback, useMemo, useContext } from 'react'
import { motion, useMotionValue } from 'framer-motion'
import { PreviewContext } from './ImagePreview'
import './HeroSection.css'

import pic1 from '../assests/pic1.jpg'
import pic2 from '../assests/pic2.jpg'
import pic3 from '../assests/pic3.jpg'

const profiles = [
  { name: 'Lorem Ipsum',     role: 'Dolor',   location: 'Sit Amet',          image: pic1 },
  { name: 'Consectetur Elit', role: 'Adipis',  location: 'Sed Tempor',        image: pic2 },
  { name: 'Magna Aliqua',    role: 'Veniam',  location: 'Quis Nostrud',      image: pic3 },
  { name: 'Ullamco Laboris', role: 'Exerci',  location: 'Nisi Aliquip',      image: pic1 },
  { name: 'Duis Aute',       role: 'Irure',   location: 'Velit Esse',        image: pic2 },
  { name: 'Fugiat Nulla',    role: 'Cupida',  location: 'Proident Sunt',     image: pic3 },
]

/* ── Card dimensions ── */
const CARD_W = 190
const CARD_H = 270
const RADIUS = 280        // translateZ distance from center
const ROTATION_SPEED = 0.12 // degrees per frame at 60fps

const EXPO_OUT = [0.16, 1, 0.3, 1]
const DUST_COUNT = 24


/* ═══════════════════════════════════════
   DUST PARTICLES
   ═══════════════════════════════════════ */
function DustParticles() {
  const particles = useMemo(() =>
    Array.from({ length: DUST_COUNT }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      size: 1 + Math.random() * 1.5,
      dur: 14 + Math.random() * 18,
      delay: Math.random() * -18,
      dx: -25 + Math.random() * 50,
      dy: -30 + Math.random() * 60,
      op: 0.12 + Math.random() * 0.28,
    }))
  , [])

  return (
    <div className="hero-dust" aria-hidden="true">
      {particles.map((p) => (
        <span
          key={p.id}
          className="hero-dust-particle"
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
            '--drift-x': `${p.dx}px`,
            '--drift-y': `${p.dy}px`,
            '--float-dur': `${p.dur}s`,
            '--float-delay': `${p.delay}s`,
            '--particle-opacity': p.op,
          }}
        />
      ))}
    </div>
  )
}


/* ═══════════════════════════════════════
   SPINDLE CARD — single card on the cylinder
   ═══════════════════════════════════════ */
function SpindleCard({ profile, index, total, onImageClick }) {
  const angle = (360 / total) * index

  return (
    <div
      className="hero-spindle-card"
      style={{
        width: CARD_W,
        height: CARD_H,
        transform: `rotateY(${angle}deg) translateZ(${RADIUS}px)`,
      }}
      onClick={() => onImageClick(profile.image, profile.name)}
    >
      <div className="hero-spindle-card-inner">
        {/* Top-left light accent */}
        <div className="hero-card-glow-top" />
        {/* Top edge reflection */}
        <div className="hero-card-reflection" />

        {/* ── Frosted info panel (top) ── */}
        <div className="hero-card-info">
          <h3 className="hero-card-name">{profile.name}</h3>
          <span className="hero-card-role">{profile.role}</span>
          <span className="hero-card-location">{profile.location}</span>
        </div>

        {/* ── Artwork image (fills remaining space) ── */}
        <div className="hero-card-image">
          <img
            src={profile.image}
            alt={profile.name}
            draggable={false}
            loading={index < 3 ? 'eager' : 'lazy'}
          />
          <div className="hero-card-image-overlay" />
        </div>

        {/* Corner accent */}
        <div className="hero-card-corner" />
      </div>
    </div>
  )
}


/* ═══════════════════════════════════════
   HERO SECTION — Main export
   ═══════════════════════════════════════ */
export default function HeroSection() {
  const containerRef = useRef(null)
  const rotationY = useMotionValue(0)
  const [paused, setPaused] = useState(false)
  const [tiltX, setTiltX] = useState(0)
  const [tiltY, setTiltY] = useState(0)
  const rafRef = useRef(null)
  const lastTime = useRef(performance.now())
  const [isMobile, setIsMobile] = useState(false)
  const { openPreview } = useContext(PreviewContext)

  /* ── Responsive ── */
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  /* ── Auto-rotation via RAF ── */
  useEffect(() => {
    if (isMobile) return

    const loop = (now) => {
      const dt = now - lastTime.current
      lastTime.current = now

      if (!paused) {
        const step = ROTATION_SPEED * (dt / 16) // normalize to 60fps
        rotationY.set(rotationY.get() + step)
      }

      rafRef.current = requestAnimationFrame(loop)
    }

    rafRef.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(rafRef.current)
  }, [paused, rotationY, isMobile])

  /* ── Mouse tilt ── */
  const handleMouseMove = useCallback((e) => {
    if (isMobile) return
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    const mx = ((e.clientX - rect.left) / rect.width - 0.5) * 2
    const my = ((e.clientY - rect.top) / rect.height - 0.5) * 2
    setTiltX(my * -6)
    setTiltY(mx * 8)
  }, [isMobile])

  const handleMouseLeave = useCallback(() => {
    setTiltX(0)
    setTiltY(0)
    setPaused(false)
  }, [])


  /* ═══ MOBILE ═══ */
  if (isMobile) {
    return (
      <section className="hero-section">
        <div className="hero-grain" />
        <div className="hero-volumetric" />
        <motion.div
          className="hero-bg-text"
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 3, ease: EXPO_OUT }}
          aria-hidden="true"
        >
          LOREMIPSUM
        </motion.div>
        <div className="hero-headline-wrap">
          <motion.p
            className="hero-eyebrow"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.3, ease: EXPO_OUT }}
          >
            LOREM IPSUM DOLOR
          </motion.p>
          <motion.h1
            className="hero-headline"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, delay: 0.5, ease: EXPO_OUT }}
          >
            Dolor Sit<br />Amet Elit
          </motion.h1>
        </div>
        <div className="hero-mobile-scroll">
          {profiles.map((p, i) => (
            <motion.div
              key={i}
              className="hero-mobile-card"
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8, delay: i * 0.08, ease: EXPO_OUT }}
            >
              <div className="hero-mobile-card-inner" onClick={() => openPreview(p.image, p.name)}>
                <div className="hero-card-info">
                  <h3 className="hero-card-name">{p.name}</h3>
                  <span className="hero-card-role">{p.role}</span>
                  <span className="hero-card-location">{p.location}</span>
                </div>
                <div className="hero-card-image">
                  <img src={p.image} alt={p.name} loading="lazy" draggable={false} />
                  <div className="hero-card-image-overlay" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    )
  }


  /* ═══ DESKTOP — 3D SPINDLE ═══ */
  return (
    <section className="hero-section">
      {/* SVG noise filter */}
      <svg className="hero-svg-filters" aria-hidden="true">
        <filter id="grain-filter">
          <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
      </svg>

      <div className="hero-grain" />
      <div className="hero-volumetric" />
      <DustParticles />

      {/* Giant background text */}
      <motion.div
        className="hero-bg-text"
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 3, ease: EXPO_OUT }}
        aria-hidden="true"
      >
        LOREMIPSUM
      </motion.div>

      {/* 3D Spindle container — tilted */}
      <div
        ref={containerRef}
        className="hero-spindle-container"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={handleMouseLeave}
        onMouseMove={handleMouseMove}
      >
        <motion.div
          className="hero-spindle-ring"
          style={{
            rotateY: rotationY,
            rotateX: tiltX,
          }}
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        >
          {profiles.map((profile, i) => (
            <SpindleCard
              key={i}
              profile={profile}
              index={i}
              total={profiles.length}
              onImageClick={openPreview}
            />
          ))}
        </motion.div>
      </div>

      {/* Ambient glow behind spindle */}
      <div className="hero-ambient-glow" />

      {/* Edge vignette */}
      <div className="hero-vignette" />
    </section>
  )
}
