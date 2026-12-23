import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

const isSingleFile = process.env.SINGLEFILE === 'true'

export default defineConfig({
  base: './',
  plugins: isSingleFile ? [react(), viteSingleFile()] : [react()],
  build: {
    // Inline optimized portraits (<100KB) so both standard and single-file builds render reliably
    assetsInlineLimit: 100_000,
  },
})
