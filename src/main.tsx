import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './lib/theme'
import './lib/prefs'
import './lib/noel'
import App from './App.tsx'
import { initI18n } from './lib/omegia-i18n'

initI18n()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
