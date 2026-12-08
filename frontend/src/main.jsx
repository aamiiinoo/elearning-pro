import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Toaster } from 'react-hot-toast'
import { BrowserRouter } from 'react-router'
import App from './App'
import { AuthProvider } from './context/AuthProvider'
import './index.css'

// Point d'entrée : on "emballe" l'application dans le router et le contexte d'authentification
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
        {/* Zone d'affichage des notifications toast (3,5 s puis disparition automatique) */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: { fontFamily: 'inherit', fontSize: '14px', borderRadius: '14px', color: '#15271f' },
            success: { iconTheme: { primary: '#1f4d3c', secondary: '#fff' } },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
