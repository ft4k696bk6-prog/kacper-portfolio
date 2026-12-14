import { defineConfig } from 'vitest/config'

// Next preserves JSX for its compiler. Tests render the share cards directly.
export default defineConfig({ oxc: { jsx: { runtime: 'automatic' } } })
