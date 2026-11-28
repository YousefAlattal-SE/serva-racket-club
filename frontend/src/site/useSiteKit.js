import { useLayoutEffect } from 'react'

/*
  Loads the design kit (public/assets: system.css, motion, layout, moments) for the public
  marketing pages only. The kit styles bare elements (main > section, h1-h3, buttons), so it is
  switched off again when the visitor moves on to the booking, account or admin screens.
  Visual only: no data, routing or auth logic lives here.
*/

const STYLES = [
  'https://fonts.googleapis.com/css2?family=Albert+Sans:wght@400..600&family=IBM+Plex+Sans+Arabic:wght@400;500&display=swap',
  '/assets/system.css',
  '/assets/ui/cards.css',
  '/assets/motion/motion.css',
  '/assets/layout/layout.css',
  '/assets/site.css',
]

const SCRIPTS = ['/assets/system.js', '/assets/motion/motion.js', '/assets/layout/layout.js']

const HTML_ATTRS = { 'data-type': 'place', 'data-radius': 'sharp', 'data-buttons': 'solid', 'data-motion': '' }

export function ensureSiteStyles() {
  STYLES.forEach((href) => {
    let link = document.head.querySelector(`link[data-site-kit="${href}"]`)
    if (!link) {
      link = document.createElement('link')
      link.rel = 'stylesheet'
      link.href = href
      link.dataset.siteKit = href
      document.head.appendChild(link)
    }
    link.media = 'all'
  })
}

let loadedOnce = false

async function runScripts() {
  for (const src of SCRIPTS) {
    const mod = await import(/* @vite-ignore */ src)
    // The first import runs each module's own init; a later visit to the page runs it again
    // for the freshly rendered markup.
    if (loadedOnce) {
      const init = mod.init || mod.default?.init
      if (typeof init === 'function') init()
    }
  }
  loadedOnce = true
}

export default function useSiteKit() {
  useLayoutEffect(() => {
    const html = document.documentElement
    ensureSiteStyles()
    Object.entries(HTML_ATTRS).forEach(([k, v]) => html.setAttribute(k, v))
    html.classList.add('site-kit')
    if (!html.classList.contains('m-enter-done')) {
      html.classList.add('m-enter', 'mo-js')
      window.setTimeout(() => html.classList.add('m-enter-done'), 700)
      window.setTimeout(() => html.classList.add('mo-safe'), 2500)
    }
    runScripts().catch((err) => console.warn('site kit:', err))
    return () => {
      document.head.querySelectorAll('link[data-site-kit]').forEach((link) => { link.media = 'not all' })
      Object.keys(HTML_ATTRS).forEach((k) => html.removeAttribute(k))
      html.classList.remove('site-kit', 'm-enter', 'mo-js')
      document.body.classList.remove('nav-locked')
    }
  }, [])
}
