import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// `npm run build:portfolio` builds the lab to live inside the portfolio at /lab/
export default defineConfig(({ mode }) => ({
  base: mode === 'portfolio' ? '/lab/' : '/',
  plugins: [react()],
}))
