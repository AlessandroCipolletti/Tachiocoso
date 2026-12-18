import { defineConfig } from 'vite'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig(({ command }) => ({
  // Relative asset URLs so one build works at the domain root or in any FTP subdirectory.
  // Dev stays on `/` because the Vite dev server does not support a relative base.
  base: command === 'build' ? './' : '/',
  root: '.',
  publicDir: 'public',
  server: {
    port: 5174,
    host: true,
  },
  preview: {
    port: 4174,
    host: true,
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'es2022',
    rollupOptions: {
      input: {
        main: path.resolve(root, 'index.html'),
        lettura: path.resolve(root, 'lettura.html'),
      },
    },
  },
}))
