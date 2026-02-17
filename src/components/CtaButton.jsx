import { motion } from 'framer-motion'

export default function CtaButton() {
  return (
    <motion.button
      initial={{ opacity: 0, x: 40, scale: 0.85 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{ duration: 1.2, delay: 1.4, ease: [0.16, 1, 0.3, 1] }}
      className="fixed bottom-10 right-10 z-50
                 bg-white text-black
                 px-8 py-4 rounded-xl
                 text-base font-semibold tracking-wide
                 flex items-center gap-3
                 border border-white/10
                 shadow-[0_0_30px_rgba(255,255,255,0.06)]
                 cursor-pointer
                 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]
                 hover:bg-black hover:text-white hover:border-white/20
                 hover:shadow-[0_0_50px_rgba(255,255,255,0.1)]
                 hover:-translate-y-1
                 active:scale-95"
    >
      Join
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
           strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 8l4 4-4 4" />
      </svg>
    </motion.button>
  )
}
