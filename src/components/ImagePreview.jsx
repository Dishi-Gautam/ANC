/**
 * ImagePreview.jsx — Global Image Preview with macOS Dock Bounce
 * ═══════════════════════════════════════════════════════════════
 *
 * Provides a React context so any component can trigger a
 * full-screen image preview. The preview enters with a
 * macOS-dock-icon–style bounce: springs up past its final
 * size, then settles back with a damped oscillation.
 *
 * Usage:
 *   1. Wrap <App /> with <ImagePreviewProvider>
 *   2. In any child: const { openPreview } = useContext(PreviewContext)
 *   3. Call openPreview(imageSrc, optionalLabel)
 */

import { createContext, useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import './ImagePreview.css'

export const PreviewContext = createContext({
  openPreview: () => {},
})

/* ── macOS Dock bounce spring config ── */
const DOCK_BOUNCE = {
  type: 'spring',
  stiffness: 400,
  damping: 22,
  mass: 0.9,
  restDelta: 0.001,
}

const DOCK_EXIT = {
  type: 'spring',
  stiffness: 500,
  damping: 30,
  mass: 0.7,
}

export function ImagePreviewProvider({ children }) {
  const [preview, setPreview] = useState(null) // { src, label }

  const openPreview = useCallback((src, label = '') => {
    setPreview({ src, label })
  }, [])

  const closePreview = useCallback(() => {
    setPreview(null)
  }, [])

  /* Close on Escape */
  useEffect(() => {
    if (!preview) return
    const onKey = (e) => e.key === 'Escape' && closePreview()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [preview, closePreview])

  /* Lock body scroll when preview is open */
  useEffect(() => {
    if (preview) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [preview])

  return (
    <PreviewContext.Provider value={{ openPreview }}>
      {children}

      <AnimatePresence>
        {preview && (
          <>
            {/* ── Backdrop ── */}
            <motion.div
              className="img-preview-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={closePreview}
            />

            {/* ── Preview container — dock bounce entry ── */}
            <motion.div
              className="img-preview-container"
              onClick={closePreview}
              initial={{ opacity: 0, scale: 0.25, y: 80 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.3, y: 60 }}
              transition={{
                scale: DOCK_BOUNCE,
                y: DOCK_BOUNCE,
                opacity: { duration: 0.2 },
              }}
            >
              {/* Close button */}
              <motion.button
                className="img-preview-close"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.5 }}
                transition={{ delay: 0.15, duration: 0.2 }}
                onClick={(e) => { e.stopPropagation(); closePreview() }}
                aria-label="Close preview"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
                     stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </motion.button>

              {/* Image with its own subtle bounce */}
              <motion.img
                src={preview.src}
                alt={preview.label || 'Preview'}
                className="img-preview-image"
                initial={{ scale: 1.15 }}
                animate={{ scale: 1 }}
                exit={{ scale: 1.08 }}
                transition={DOCK_BOUNCE}
                draggable={false}
                onClick={(e) => e.stopPropagation()}
              />

              {/* Label */}
              {preview.label && (
                <motion.div
                  className="img-preview-label-wrap"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ delay: 0.12, duration: 0.35 }}
                >
                  <span className="img-preview-label">{preview.label}</span>
                </motion.div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </PreviewContext.Provider>
  )
}
