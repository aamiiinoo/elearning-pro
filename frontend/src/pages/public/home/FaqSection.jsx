import { useState } from 'react'
import Highlight from '../../../components/Highlight'
import Icon from '../../../components/Icon'
import Reveal from '../../../components/Reveal'

// Questions réelles sur la plateforme (les réponses décrivent ce que le site fait vraiment)
const QUESTIONS = [
  {
    question: 'L’inscription est-elle gratuite ?',
    answer: 'Oui. Créer un compte et s’inscrire aux formations est entièrement gratuit : la plateforme ne propose aucun paiement ni abonnement.',
  },
  {
    question: 'Comment devenir formateur ?',
    answer: 'Au moment de créer votre compte, choisissez le rôle « Formateur ». Vous pourrez alors créer vos formations, ajouter leurs leçons et suivre vos inscrits.',
  },
  {
    question: 'Les formations sont-elles vérifiées ?',
    answer: 'Oui. Un administrateur relit chaque formation avant sa publication. Si le formateur modifie ensuite son contenu, elle repasse en validation.',
  },
  {
    question: 'Comment ma progression est-elle calculée ?',
    answer: 'C’est le nombre de leçons que vous avez marquées comme terminées, divisé par le nombre total de leçons. À 100 %, la formation s’affiche « Terminée ».',
  },
  {
    question: 'Puis-je donner mon avis sur une formation ?',
    answer: 'Oui, si vous y êtes inscrit : une note de 1 à 5 étoiles et un commentaire. Un seul avis par formation, que vous pouvez modifier.',
  },
  {
    question: 'Les leçons contiennent-elles des PDF ?',
    answer: 'Une leçon peut contenir un texte, une vidéo YouTube et un fichier PDF, que vous pouvez lire dans la page ou télécharger. Ces supports sont réservés aux inscrits.',
  },
]

/**
 * FAQ en accordéon (cible du lien /#faq).
 * Accessibilité : chaque question est un vrai <button> avec aria-expanded et aria-controls,
 * relié à son panneau de réponse (role="region" + aria-labelledby).
 */
export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState(0) // la première question est ouverte au départ

  return (
    <Reveal as="section" id="faq" aria-labelledby="faq-title" className="container-page scroll-mt-24 pt-24">
      <div className="mx-auto max-w-2xl text-center">
        <h2 id="faq-title" className="section-title">
          Questions <Highlight>fréquentes</Highlight>
        </h2>
        <p className="section-subtitle">Tout ce qu’il faut savoir avant de commencer.</p>
      </div>

      <ul className="mx-auto mt-12 grid max-w-5xl items-start gap-4 lg:grid-cols-2">
        {QUESTIONS.map((item, index) => {
          const open = openIndex === index
          return (
            <li key={item.question} className={`rounded-2xl border bg-white transition-colors duration-200 ${open ? 'border-primary/40' : 'border-border'}`}>
              <h3>
                <button
                  type="button"
                  id={`faq-question-${index}`}
                  aria-expanded={open}
                  aria-controls={`faq-answer-${index}`}
                  onClick={() => setOpenIndex(open ? null : index)}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left font-semibold"
                >
                  {item.question}
                  <span
                    className={`flex size-8 shrink-0 items-center justify-center rounded-full transition-colors duration-200 ${
                      open ? 'bg-accent text-white' : 'bg-primary-soft text-primary'
                    }`}
                  >
                    <Icon name={open ? 'minus' : 'plus'} className="size-4" />
                  </span>
                </button>
              </h3>
              <div id={`faq-answer-${index}`} role="region" aria-labelledby={`faq-question-${index}`} hidden={!open} className="px-5 pb-5 text-sm leading-relaxed text-muted">
                {item.answer}
              </div>
            </li>
          )
        })}
      </ul>
    </Reveal>
  )
}
