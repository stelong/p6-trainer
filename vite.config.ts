import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // relative asset paths: the build works at any URL (e.g. GitHub Pages at /p6-trainer/)
  base: './',
  plugins: [react()],
})
