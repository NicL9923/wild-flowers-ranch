import { StrictMode } from 'react'

import { flushSync } from 'react-dom'
import { createRoot, hydrateRoot } from 'react-dom/client'

import App from './App'
import './index.css'

const root = document.getElementById('root')!
const page = (
  <StrictMode>
    <App />
  </StrictMode>
)
if (root.hasChildNodes()) {
  hydrateRoot(root, page)
} else {
  // Vite development serves the empty template. Mount before fragment navigation.
  flushSync(() => createRoot(root).render(page))
  if (location.hash === '#family') {
    document.getElementById('family')?.scrollIntoView()
  }
}
