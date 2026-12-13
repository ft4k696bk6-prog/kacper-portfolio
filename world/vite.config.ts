import { defineConfig, loadEnv } from 'vite'
import { resolve } from 'node:path'

export default defineConfig(({mode}) => ({
  resolve: { alias: {
    '@': resolve('business/src'),
    '@world': resolve('src'),
    ...Object.fromEntries(['image', 'link', 'navigation', 'script'].map(name =>
      ['next/' + name, resolve('business/shims/' + name + '.tsx')])),
  } },
  define: {
    'process.env': JSON.stringify(loadEnv(mode, process.cwd(), 'NEXT_PUBLIC_')),
  },
  build: { manifest:true, chunkSizeWarningLimit: 1600 },
}))
