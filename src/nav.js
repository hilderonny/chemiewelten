// Bottom navigation: one entry per page, single source for the routes in
// main.js and for BottomNav.vue. Paths are stored nowhere (no save impact).
import { ref } from 'vue'

export const NAV_ITEMS = [
  { path: '/', label: 'Lernen', icon: 'nav-learn', view: 'HomeView', component: () => import('./views/HomeView.vue') },
  { path: '/lab', label: 'Labor', icon: 'nav-lab', view: 'LabView', component: () => import('./views/LabView.vue') },
  { path: '/elements', label: 'Elemente', icon: 'nav-elements', view: 'ElementsView', component: () => import('./views/ElementsView.vue') },
  { path: '/book', label: 'Buch', icon: 'nav-book', view: 'BookView', component: () => import('./views/BookView.vue') },
  { path: '/me', label: 'Ich', icon: 'nav-me', view: 'MeView', component: () => import('./views/MeView.vue') },
]

/** Whether a nav entry is the current page; „Lernen“ also covers area pages. */
export function isNavActive(item, path) {
  if (item.path === '/') return path === '/' || path.startsWith('/area/')
  return path === item.path
}

/** Path inside „Lernen“ worth returning to: area pages as they are, a lesson as its area; null outside. */
export function learnPathOf(path) {
  if (path === '/') return path
  const m = path.match(/^(\/area\/[^/]+)(?:\/lesson\/.*)?$/)
  return m ? m[1] : null
}

// Last page visited inside „Lernen“ (this session only), kept up to date by the router in main.js.
export const lastLearnPath = ref('/')
export function rememberLearnPath(path) {
  const p = learnPathOf(path)
  if (p) lastLearnPath.value = p
}

/**
 * Where a nav entry leads: „Lernen“ from another tab returns to the last area page;
 * tapped while already inside „Lernen“ it goes to the overview.
 */
export function navTarget(item, currentPath, lastPath) {
  if (item.path !== '/' || isNavActive(item, currentPath)) return item.path
  return lastPath
}
