import { defineConfig, loadEnv } from 'vite'
import { resolve } from 'node:path'

export default defineConfig(({mode, isSsrBuild}) => ({
  resolve: { alias: {
    '@': resolve('business/src'),
    '@world': resolve('src'),
    ...Object.fromEntries(['image', 'link', 'navigation', 'script'].map(name =>
      ['next/' + name, resolve('business/shims/' + name + '.tsx')])),
  } },
  define: {
    'process.env': JSON.stringify(loadEnv(mode, process.cwd(), 'NEXT_PUBLIC_')),
  },
  build: {
    manifest: true,
    chunkSizeWarningLimit: 1600,
    // Splitting each small SVG into a separate module delays the first
    // interaction on a cold visit. Keep page-specific icons with their page.
    rolldownOptions: isSsrBuild ? undefined : {
      output: {
        codeSplitting: {
          groups: [{
            name: 'shared-icons',
            test: /[\\/]node_modules[\\/]lucide-react[\\/]dist[\\/]esm[\\/]icons[\\/]/,
            minShareCount: 3,
            includeDependenciesRecursively: false,
          }],
        },
      },
    },
  },
}))
