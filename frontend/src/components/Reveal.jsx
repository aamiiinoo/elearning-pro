import { useEffect, useRef, useState } from 'react'

/**
 * Fait apparaître doucement son contenu quand il entre dans l'écran (au défilement).
 *
 * IntersectionObserver : une API du navigateur qui prévient quand un élément devient visible,
 * sans écouter l'événement "scroll" en continu (plus léger).
 * L'animation elle-même est en CSS (classes .reveal / .is-visible dans index.css) et elle est
 * désactivée si l'utilisateur a choisi « réduire les animations » dans son système.
 */
export default function Reveal({ as: Tag = 'div', className = '', children, ...props }) {
  const ref = useRef(null)
  // Navigateur trop ancien (sans IntersectionObserver) : on affiche tout de suite
  const [visible, setVisible] = useState(() => typeof IntersectionObserver === 'undefined')

  useEffect(() => {
    if (visible) return
    const element = ref.current
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect() // une seule apparition : on arrête d'observer
        }
      },
      { rootMargin: '0px 0px -10% 0px' }, // déclenche un peu avant que l'élément soit entièrement visible
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [visible])

  return (
    <Tag ref={ref} className={`reveal ${visible ? 'is-visible' : ''} ${className}`} {...props}>
      {children}
    </Tag>
  )
}
