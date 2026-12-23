import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // the site lives at the root of its domain; BASE=./ makes a copy that runs from any folder
  base: process.env.BASE ?? '/',
  plugins: [react()],
  // three.js is most of the 3D part, which loads on its own after the text
  build: { chunkSizeWarningLimit: 700 },
})
