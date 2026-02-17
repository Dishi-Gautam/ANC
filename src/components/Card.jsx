import { motion } from 'framer-motion'

export default function Card({ name, role, location, image, index, total }) {
  // Distribute cards around Y-axis cylinder
  const angle = (360 / total) * index
  const radius = 320 // translateZ distance

  return (
    <motion.div
      className="absolute w-[280px] h-[380px] md:w-[300px] md:h-[400px]"
      style={{
        transform: `rotateY(${angle}deg) translateZ(${radius}px)`,
        transformStyle: 'preserve-3d',
        backfaceVisibility: 'hidden',
      }}
      whileHover={{ scale: 1.06, z: 40 }}
      transition={{ type: 'spring', stiffness: 200, damping: 20 }}
    >
      <div
        className="relative w-full h-full rounded-2xl overflow-hidden
                    border border-white/[0.08]
                    bg-black/70 backdrop-blur-xl
                    shadow-[0_8px_40px_rgba(0,0,0,0.6)]
                    hover:shadow-[0_0_60px_rgba(255,255,255,0.06)]
                    transition-shadow duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]
                    flex flex-col group cursor-pointer"
        style={{ animationName: 'glow-pulse', animationDuration: '4s', animationIterationCount: 'infinite' }}
      >
        {/* ── Top: name + label ── */}
        <div className="p-6 pb-3 flex-shrink-0">
          <h3 className="text-xl md:text-2xl font-semibold text-white leading-tight tracking-tight">
            {name}
          </h3>
          <span className="mt-1 inline-block text-[10px] font-semibold uppercase tracking-[2px] text-white/35">
            {role}
          </span>
        </div>

        {/* ── Meta ── */}
        <div className="px-6 pb-3 flex-shrink-0">
          <span className="block text-xs font-medium text-white/80">{role}</span>
          <span className="block text-[11px] text-white/35">{location}</span>
        </div>

        {/* ── Image ── */}
        <div className="flex-1 relative overflow-hidden">
          <img
            src={image}
            alt={name}
            className="w-full h-full object-cover
                       transition-transform duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)]
                       group-hover:scale-110"
            loading="lazy"
          />
          {/* subtle gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
        </div>

        {/* ── White corner accent ── */}
        <div
          className="absolute top-0 right-0 w-12 h-12 opacity-20"
          style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 0)', background: '#fff' }}
        />
      </div>
    </motion.div>
  )
}
