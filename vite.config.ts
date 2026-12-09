import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// base './' : l'appli marche aussi bien sur GitLab Pages / Netlify que dans l'APK (Capacitor).
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
