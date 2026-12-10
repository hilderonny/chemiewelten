import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'
import { readFile } from 'node:fs/promises'

// `lesson.json?title` → a module exporting only the lesson title, so the map
// can show titles without bundling the (lazy-loaded) lessons; `?lab` likewise
// for the lab data of a lesson (free lab shelf, tools, discovered elements).
function lessonTitles() {
  return {
    name: 'lesson-titles',
    enforce: 'pre',
    async load(id) {
      if (id.endsWith('.json?title')) {
        const { title } = JSON.parse(await readFile(id.slice(0, -'?title'.length), 'utf8'))
        return `export const title = ${JSON.stringify(title)}`
      }
      // `lesson.json?lab` → the interactive steps reduced to what the free lab
      // needs (substances used, coach targets), without the lesson text.
      if (id.endsWith('.json?lab')) {
        const { steps } = JSON.parse(await readFile(id.slice(0, -'?lab'.length), 'utf8'))
        const lab = steps.filter((s) => ['build', 'lab', 'balance'].includes(s.type)).map((s) => ({
          type: s.type, shelf: s.shelf, target: s.target, accept: s.accept, reaction: s.reaction,
          coach: s.coach?.map((c) => ({ target: c.target })),
        }))
        return `export const steps = ${JSON.stringify(lab)}`
      }
      return null
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [
    lessonTitles(),
    vue(),
    VitePWA({
      registerType: 'autoUpdate',
      // Own cache id: Lernwelten runs on the same origin (GitHub Pages).
      workbox: { cacheId: 'chemiewelten', globPatterns: ['**/*.{js,css,html,svg,json,woff2}'] },
      manifest: {
        id: './',
        name: 'Chemiewelten',
        short_name: 'Chemiewelten',
        lang: 'de',
        description: 'Chemie zum Anfassen: Moleküle bauen, experimentieren, entdecken',
        theme_color: '#17625f',
        background_color: '#e4dfe9',
        display: 'standalone',
        icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }],
      },
    }),
  ],
})
