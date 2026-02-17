/**
 * Hero.jsx — Diagonal Floating 3D Card Stack
 * =============================================
 *
 * DESIGN CONCEPT:
 * Cards are arranged on a DIAGONAL CURVED ARC sweeping from
 * bottom-left to top-right. Each card sits at a unique point
 * on an imaginary parabolic rail in 3D space. The center card
 * is dominant — largest, closest to viewer, least rotated.
 * Edge cards recede into depth with progressively aggressive
 * X/Y rotation and smaller scale, creating cinematic parallax.
 *
 * CRITICAL 3D CSS RULES:
 *
 * 1. perspective (2000px) on the PERSPECTIVE CONTAINER:
 *    Defines the viewer's distance from Z=0. Acts as the camera
 *    focal length. Lower = more dramatic fish-eye; higher = subtle.
 *    2000px is cinematic without warping edge cards.
 *
 * 2. transform-style: preserve-3d on the 3D STAGE:
 *    Tells the browser: "render children in a SHARED 3D space."
 *    Without this, translateZ and rotateY on children are ignored
 *    and the entire layout renders flat on a single plane.
 *
 * 3. NO overflow:hidden on any 3D ancestor — CRITICAL:
 *    Per CSS Transforms Level 2 §5: "If overflow is not visible,
 *    transform-style: preserve-3d is treated as flat."
 *    overflow:hidden on ANY ancestor in the 3D chain collapses
 *    the entire depth rendering. This is the #1 cause of cards
 *    disappearing on hover. overflow:hidden is ONLY applied to
 *    the leaf card content div (which has no preserve-3d).
 *
 * 4. z-index stacking strategy:
 *    At rest: center cards have higher zIndex (physically closer).
 *    On hover: active card jumps to zIndex 50 — guaranteed to
 *    render above ALL siblings. Prevents occlusion/disappear bugs.
 *
 * 5. No backfaceVisibility:hidden:
 *    That property causes cards to vanish once rotated past 90°.
 *    Since our diagonal arc uses aggressive Y-rotation (up to 38°),
 *    combined with hover snap-to-neutral, backface culling would
 *    cause visible popping. We leave it as default (visible).
 */

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import './Hero.css'

import pic1 from '../assests/pic1.jpg'
import pic2 from '../assests/pic2.jpg'
import pic3 from '../assests/pic3.jpg'

/* ── Card data ──────────────────────────────────────── */
const cards = [
  { id: 1, name: 'An Bohdan',       role: 'Artist',  location: 'Kyiv, Ukraine',       image: pic1 },
  { id: 2, name: 'Baimba Kamara',   role: 'Curator', location: 'Paris, France',       image: pic2 },
  { id: 3, name: 'Alberto Balocca', role: 'Artist',  location: 'Milan, Italy',        image: pic3 },
  { id: 4, name: 'Thomas Ostern',   role: 'Curator', location: 'Berlin, Amsterdam',   image: pic1 },
]

/*
 * DIAGONAL ARC POSES
 * ──────────────────
 * Cards sweep bottom-left → top-right on a parabolic curve.
 *
 *   x, y   — 2D position offset from center (px).
 *            Negative x = left, negative y = up.
 *            The diagonal is created by coupling x with y:
 *            cards further right are also higher up.
 *
 *   z      — Depth offset. Center cards have positive z (closer
 *            to viewer). Edge cards have negative z (receded).
 *            This creates natural depth parallax.
 *
 *   rotateY — Horizontal rotation. Left cards face slightly right
 *             (negative), right cards face slightly left (positive).
 *             Center card is near-neutral. This "fan" effect mimics
 *             cards fanned out in a hand of cards.
 *
 *   rotateX — Vertical tilt. Edge cards tilt slightly away from
 *             the viewer, adding to the "looking down at a table"
 *             cinematic perspective.
 *
 *   rotateZ — Banking / twist. Subtle rotation around the Z-axis
 *             prevents the arrangement from looking mechanical.
 *             Left cards bank counter-clockwise; right cards clockwise.
 *
 *   scale   — Size falloff. Center = 1.0 (dominant). Edges shrink
 *             to ~0.82, reinforcing depth hierarchy.
 *
 *   zIndex  — Occlusion order. Center = highest (5). Edges = lowest.
 */
const DIAGONAL_POSES = [
  //  x       y       z    rotateY  rotateX  rotateZ  scale  zIndex
  { x: -380, y: 120,  z: -200, rotateY: -32, rotateX: 8,   rotateZ: -8,   scale: 0.82, zIndex: 1 },
  { x: -150, y: 30,   z: -40,  rotateY: -14, rotateX: 3,   rotateZ: -3,   scale: 0.93, zIndex: 3 },
  { x: 60,   y: -40,  z: 80,   rotateY:  2,  rotateX: -1,  rotateZ: 0.5,  scale: 1.0,  zIndex: 5 },
  { x: 300,  y: -110, z: -120, rotateY:  24, rotateX: 6,   rotateZ: 5,    scale: 0.87, zIndex: 2 },
]

/*
 * SPRING PHYSICS — Controls ALL hover / unhover transitions.
 *
 * type: 'spring' — uses a damped spring differential equation
 *   instead of cubic-bezier. This produces organic, natural
 *   motion with realistic deceleration and subtle overshoot.
 *
 * stiffness: 140 — how "tight" the spring is. Higher = snappier.
 *   140 is responsive without feeling jarring.
 *
 * damping: 20 — friction/resistance. Prevents endless oscillation.
 *   20 gives one subtle overshoot then smooth settle.
 *
 * mass: 0.8 — lighter mass = quicker response to state changes.
 *   0.8 makes cards feel lightweight and responsive.
 */
const SPRING = { type: 'spring', stiffness: 140, damping: 20, mass: 0.8 }

/* Expo-out ease for entrance animations (fast attack, long tail) */
const EXPO_OUT = [0.16, 1, 0.3, 1]

function Hero() {
  const [hoveredIndex, setHoveredIndex] = useState(-1)
  const [hasEntered, setHasEntered] = useState(false)
  const [stageScale, setStageScale] = useState(1)
  const [isMobile, setIsMobile] = useState(false)

  /* ── Responsive stage scaling ─────────────────────── */
  useEffect(() => {
    const handleResize = () => {
      const w = window.innerWidth
      setIsMobile(w < 768)
      /*
       * scale3d uniformly shrinks the ENTIRE 3D scene on
       * smaller viewports. This preserves ALL depth ratios,
       * rotation angles, and parallax relationships without
       * needing per-breakpoint pose recalculation.
       *
       * scale3d (not scale) is critical: the Z-axis must
       * scale proportionally to X/Y, otherwise cards at
       * positive Z "pop out" too far on small screens.
       */
      if (w >= 1440) setStageScale(1)
      else if (w >= 1200) setStageScale(0.82)
      else if (w >= 1024) setStageScale(0.68)
      else if (w >= 768)  setStageScale(0.52)
    }
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  /*
   * After ~2.6s the staggered entrance completes.
   * Flip to spring transitions so hover/unhover is instant
   * (entrance uses duration-based ease with stagger delays
   * which would interfere with immediate hover response).
   */
  useEffect(() => {
    const t = setTimeout(() => setHasEntered(true), 2600)
    return () => clearTimeout(t)
  }, [])

  /* ═══════════════════════════════════════════════════
     MOBILE — Vertical stack, no 3D
     Touch-friendly scrollable column with subtle entrance.
     ═══════════════════════════════════════════════════ */
  if (isMobile) {
    return (
      <section className="hero hero--mobile">
        {/* Watermark */}
        <motion.h1
          className="hero-title"
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 2, ease: EXPO_OUT }}
        >
          FOLLOWART
        </motion.h1>

        <div className="hero-mobile-scroll">
          {cards.map((card, i) => (
            <motion.div
              key={card.id}
              className="hero-mobile-card"
              initial={{ opacity: 0, y: 60 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, delay: i * 0.08, ease: EXPO_OUT }}
            >
              <div className="card-top">
                <h3 className="card-name">{card.name}</h3>
                <span className="card-label">{card.role}</span>
              </div>
              <div className="card-bottom">
                <div className="card-meta">
                  <span className="card-role-tag">{card.role}</span>
                  <span className="card-location">{card.location}</span>
                </div>
                <div className="card-image">
                  <img src={card.image} alt={card.name} loading="lazy" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    )
  }

  /* ═══════════════════════════════════════════════════
     DESKTOP — Diagonal Floating 3D Card Arc
     ═══════════════════════════════════════════════════ */
  return (
    <section className="hero">
      {/* ── Large faded watermark behind cards ── */}
      <div className="hero-background">
        <motion.h1
          className="hero-title"
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 2.5, ease: EXPO_OUT }}
        >
          FOLLOWART
        </motion.h1>
      </div>

      {/*
       * PERSPECTIVE CONTAINER
       *
       * perspective: 2000px creates the 3D viewing frustum.
       * All descendant transforms are rendered relative to this
       * camera position. The perspectiveOrigin at (50%, 48%)
       * shifts the vanishing point slightly above center for
       * a cinematic "looking slightly down at the scene" angle
       * that enhances the diagonal sweep.
       *
       * No overflow restriction — would flatten preserve-3d.
       */}
      <div className="hero-perspective">
        {/*
         * RESPONSIVE SCALE WRAPPER
         *
         * Uniformly scales the entire 3D stage using CSS scale3d.
         * This is applied via a wrapper div — NOT on the stage itself —
         * so the stage's preserve-3d is unaffected.
         *
         * transform does NOT break preserve-3d (only overflow does).
         */}
        <div
          className="hero-scale-wrapper"
          style={{ transform: `scale3d(${stageScale}, ${stageScale}, ${stageScale})` }}
        >
          {/*
           * 3D STAGE — The shared 3D coordinate system.
           *
           * transform-style: preserve-3d is THE critical property.
           * Children participate in a SHARED 3D space rather than
           * each being flattened into its parent's plane.
           *
           * The subtle floating animation adds ambient life —
           * mimics a WebGL scene with gentle camera sway.
           */}
          <motion.div
            className="hero-stage"
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          >
            {cards.map((card, i) => {
              const pose = DIAGONAL_POSES[i]
              const isHovered = hoveredIndex === i

              return (
                <motion.div
                  key={card.id}
                  className="hero-card-wrapper"
                  style={{
                    /*
                     * preserve-3d on each card wrapper so its transform
                     * (rotateY, translateZ) participates in the parent's
                     * 3D scene. Without this, depth is lost.
                     */
                    transformStyle: 'preserve-3d',

                    /*
                     * Z-INDEX MANAGEMENT:
                     * At rest: depth-ordered (center card highest).
                     * On hover: jump to 50 — guaranteed above all siblings.
                     * This is the fix for cards disappearing behind neighbors.
                     */
                    zIndex: isHovered ? 50 : pose.zIndex,
                  }}
                  /*
                   * ENTRANCE — Cards cascade in from below with spin.
                   *
                   * Alternating spin direction via (i % 2) prevents
                   * a uniform "sliding doors" feel. Each card arrives
                   * from a unique trajectory.
                   */
                  initial={{
                    opacity: 0,
                    x: 0,
                    y: 500,
                    z: -600,
                    rotateY: (i % 2 === 0 ? 1 : -1) * 90,
                    rotateX: -30,
                    rotateZ: (i % 2 === 0 ? -1 : 1) * 20,
                    scale: 0.2,
                  }}
                  /*
                   * TARGET STATE — Responds to hover.
                   *
                   * At rest: card sits in its diagonal arc pose.
                   * On hover:
                   *   • All rotations snap to 0 → card faces viewer squarely
                   *   • z → pose.z + 220 → card translates TOWARD the viewer
                   *   • y lifts 30px → emphasizes "rising" from the arc
                   *   • scale → 1.12 → subtle enlargement for focus
                   *
                   * The combination of "face me + come closer + grow"
                   * creates a premium "card comes alive" interaction
                   * without any clipping, flickering, or disappearing.
                   */
                  animate={{
                    opacity: 1,
                    x: pose.x,
                    y: isHovered ? pose.y - 30 : pose.y,
                    z: isHovered ? pose.z + 220 : pose.z,
                    rotateY: isHovered ? 0 : pose.rotateY,
                    rotateX: isHovered ? 0 : pose.rotateX,
                    rotateZ: isHovered ? 0 : pose.rotateZ,
                    scale: isHovered ? 1.12 : pose.scale,
                  }}
                  /*
                   * TRANSITION SWITCHING:
                   *
                   * Before entrance completes → use duration ease with
                   * staggered delay so cards cascade in sequentially.
                   *
                   * After entrance → switch to spring physics for
                   * immediate, organic hover responsiveness.
                   *
                   * Without this switch, the entrance delay would cause
                   * a sluggish response on the first hover attempt.
                   */
                  transition={
                    hasEntered
                      ? SPRING
                      : { duration: 1.6, delay: 0.2 + i * 0.15, ease: EXPO_OUT }
                  }
                  onHoverStart={() => setHoveredIndex(i)}
                  onHoverEnd={() => setHoveredIndex(-1)}
                >
                  {/* ═══════════════════════════════════════
                      CARD CONTENT — The visible card face
                      ═══════════════════════════════════════ */}
                  <div
                    className="hero-card"
                    style={{
                      /*
                       * overflow:hidden IS SAFE here because:
                       *
                       * 1. This div renders flat content (text, images).
                       * 2. It does NOT have transform-style: preserve-3d.
                       * 3. Only the PARENT motion.div uses preserve-3d.
                       *
                       * The CSS spec rule ("overflow ≠ visible → flattens
                       * preserve-3d") only applies to elements that HAVE
                       * preserve-3d set. This leaf div doesn't, so
                       * overflow:hidden safely clips to rounded corners.
                       */
                      boxShadow: isHovered
                        ? '0 60px 120px rgba(0,0,0,0.85), 0 0 80px rgba(255,255,255,0.03), inset 0 0 0 1px rgba(255,255,255,0.08)'
                        : '0 30px 80px rgba(0,0,0,0.5), inset 0 0 0 1px rgba(255,255,255,0.05)',
                    }}
                  >
                    {/* ── Name & Role ── */}
                    <div className="card-top">
                      <h3 className="card-name">{card.name}</h3>
                      <span className="card-label">{card.role}</span>
                    </div>

                    {/* ── Location meta ── */}
                    <div className="card-bottom">
                      <div className="card-meta">
                        <span className="card-role-tag">{card.role}</span>
                        <span className="card-location">{card.location}</span>
                      </div>

                      {/* ── Image with hover zoom ── */}
                      <div className="card-image">
                        <img
                          src={card.image}
                          alt={card.name}
                          className={isHovered ? 'zoomed' : ''}
                          loading="lazy"
                        />
                        {/* Gradient overlay — depth + text contrast */}
                        <div className="card-image-overlay" />
                      </div>
                    </div>

                    {/* White corner accent — geometric premium detail */}
                    <div className="card-corner-accent" />
                  </div>
                </motion.div>
              )
            })}
          </motion.div>
        </div>
      </div>

      {/* ── Ambient radial glow — adds depth behind cards ── */}
      <div className="hero-ambient" aria-hidden="true">
        <div className="hero-ambient-circle" />
      </div>

      {/* ── Join CTA button ── */}
      <motion.button
        className="join-btn"
        initial={{ opacity: 0, x: 60, scale: 0.8 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        transition={{ duration: 1.2, delay: 1.8, ease: EXPO_OUT }}
      >
        <span>Join</span>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
          <path d="M12 8L16 12L12 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </motion.button>
    </section>
  )
}

export default Hero

