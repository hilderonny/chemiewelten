// Dev-only: outlines are not part of the app. Imported only by ReviewView,
// which is registered only on the dev server.
import { Outline } from './schema.js'

const files = import.meta.glob('./areas/*/outline.json', { eager: true, import: 'default' })

// area id -> safeParse result
export const outlines = Object.fromEntries(
  Object.entries(files).map(([path, data]) => [path.split('/')[2], Outline.safeParse(data)]),
)
