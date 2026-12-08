import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Di-host di GitHub Pages: https://khadiam.github.io/pembuat-cv-ats/
export default defineConfig({
  base: '/pembuat-cv-ats/',
  plugins: [react(), tailwindcss()],
})
