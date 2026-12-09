import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createRouter, createWebHashHistory } from 'vue-router'
import App from './App.vue'
import { useGameStore, persistGameStore } from './stores/game.js'
import '@fontsource/jersey-10/latin-400.css'
import '@fontsource/handjet/latin-400.css'
import '@fontsource/handjet/latin-700.css'
import '@fontsource/jetbrains-mono/latin-400.css'
import './style.css'
import { applyPaletteVars } from './pixel/css.js'
import { NAV_ITEMS, rememberLearnPath } from './nav.js'

const router = createRouter({
  // Hash history works on any static host without rewrite rules.
  history: createWebHashHistory(),
  routes: [
    ...NAV_ITEMS.map(({ path, component, props }) => ({ path, component, props: props ?? false })),
    { path: '/area/:areaId', component: () => import('./views/AreaView.vue'), props: true },
    { path: '/area/:areaId/lesson/:lessonId', name: 'lesson', component: () => import('./views/LessonView.vue'), props: true },
    // Unknown routes (e.g. dev-only pages in production) go home instead of a blank page.
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

// Content review page and style guide for authors: dev server only, never in the production bundle.
if (import.meta.env.DEV) {
  router.addRoute({ path: '/review', component: () => import('./views/ReviewView.vue') })
  router.addRoute({ path: '/styleguide', component: () => import('./views/StyleguideView.vue') })
}

// „Lernen“ in the bottom nav returns to the last area page.
router.afterEach((to) => rememberLearnPath(to.path))

applyPaletteVars(document.documentElement)
const app = createApp(App).use(createPinia()).use(router)
persistGameStore(useGameStore())
app.mount('#app')
