import { useEffect, useRef, useContext } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { PreviewContext } from './ImagePreview'
import './MainGrid.css'
import pic1 from '../assests/pic1.jpg'
import pic2 from '../assests/pic2.jpg'
import pic3 from '../assests/pic3.jpg'

gsap.registerPlugin(ScrollTrigger)

const gridItems = [
  { label: 'Indoor', image: pic1 },
  { label: 'Outdoor', image: pic2 },
  { label: 'Flex lights', image: pic3 },
  { label: 'The Factory', image: pic2 },
  { label: 'Linealight Collection', image: pic1 },
  { label: 'Stilnovo', image: pic3 },
]

/* Spring-like ease for overlay entrance */
function MainGrid() {
  const gridRef = useRef(null)
  const { openPreview } = useContext(PreviewContext)

  /* ── GSAP scroll entrance + parallax ── */
  useEffect(() => {
    const gridItemElements = gridRef.current.querySelectorAll('.grid-item')

    gridItemElements.forEach((item) => {
      const img = item.querySelector('.grid-image')

      gsap.fromTo(item,
        { opacity: 0, y: 60, scale: 0.95 },
        {
          opacity: 1, y: 0, scale: 1,
          duration: 0.8, ease: 'power3.out',
          scrollTrigger: {
            trigger: item,
            start: 'top 85%',
            end: 'top 40%',
            toggleActions: 'play none none reverse',
          },
        }
      )

      gsap.to(img, {
        yPercent: -10,
        ease: 'none',
        scrollTrigger: {
          trigger: item,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1.5,
        },
      })
    })

    return () => ScrollTrigger.getAll().forEach((t) => t.kill())
  }, [])

  return (
    <section className="main-grid" ref={gridRef}>
      {gridItems.map((item, index) => (
        <div
          key={index}
          className="grid-item"
          onClick={() => openPreview(item.image, item.label)}
        >
          <img
            src={item.image}
            alt={item.label}
            className="grid-image"
            loading="lazy"
            draggable={false}
          />
          <div className="grid-overlay" />
          <span className="label">{item.label}</span>
        </div>
      ))}
    </section>
  )
}

export default MainGrid
