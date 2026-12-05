import { createContext } from 'react'

// Le "contexte" partagé : toute l'application peut lire l'utilisateur connecté
// sans le passer de component en component (props).
export const AuthContext = createContext(null)
