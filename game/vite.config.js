import { defineConfig } from 'vite'
// The entry has no lazy imports or preload links.
export default defineConfig({ build: { modulePreload: false } })
