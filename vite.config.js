import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// base './' makes the build work from any folder, e.g. GitHub Pages at /number_systems/ (routes use the hash).
export default defineConfig({ base: './', plugins: [react(), tailwindcss()] })
