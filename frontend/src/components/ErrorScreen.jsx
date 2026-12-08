import { Link } from 'react-router'
import ArrowDot from './ArrowDot'
import photoBibliotheque from '../assets/photos/bibliotheque.webp'

/**
 * Écran d'erreur commun aux pages 404 et 403 :
 * photo en noir et blanc qui remplit l'écran, voile crème/vert par-dessus,
 * code d'erreur en serif géant, titre, message et bouton orange.
 *
 * Props :
 * - code       : « 404 » ou « 403 »
 * - title      : phrase principale (ex. « Cette page n'existe pas. »)
 * - children   : message complémentaire (facultatif)
 * - actionTo / actionLabel : lien du bouton orange
 * - className  : hauteur et forme du bloc (par défaut : tout l'écran sous la navbar)
 */
export default function ErrorScreen({ code, title, children, actionTo, actionLabel, className = 'min-h-[calc(100dvh-5rem)]' }) {
  return (
    <section className={`relative isolate flex items-center justify-center overflow-hidden px-6 py-16 ${className}`}>
      {/* Photo décorative (alt vide : elle n'apporte pas d'information) */}
      <img src={photoBibliotheque} alt="" className="absolute inset-0 -z-20 size-full object-cover grayscale" />
      {/* Voile : crème en haut, vert en bas, pour que le texte reste lisible */}
      <div className="absolute inset-0 -z-10 bg-linear-to-b from-background/95 via-background/85 to-primary/60" />

      <div className="text-center">
        {/* Le code est décoratif pour les lecteurs d'écran : le titre h1 porte le message */}
        <p aria-hidden="true" className="font-display text-[9rem] leading-none font-light text-primary sm:text-[13rem]">
          {code}
        </p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl">{title}</h1>
        {children && <p className="mx-auto mt-4 max-w-md text-foreground/80">{children}</p>}
        <Link to={actionTo} className="btn btn-accent btn-lg mt-8">
          {actionLabel} <ArrowDot className="size-8" />
        </Link>
      </div>
    </section>
  )
}
