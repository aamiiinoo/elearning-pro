import { useState } from 'react'
import Icon from './Icon'

/** Champ mot de passe avec un bouton pour afficher / masquer le texte. */
export default function PasswordInput({ id, value, onChange, error, autoComplete = 'current-password', ...props }) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="relative">
      <input
        id={id}
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        className={`input pr-11 ${error ? 'input-error' : ''}`}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      />
      <button
        type="button"
        onClick={() => setVisible(!visible)}
        className="absolute top-1/2 right-1 flex size-9 -transtone-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted hover:text-foreground"
        aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
      >
        <Icon name={visible ? 'eye-off' : 'eye'} className="size-4" />
      </button>
    </div>
  )
}
