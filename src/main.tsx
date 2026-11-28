import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

// In production the HTML is prerendered at build time (scripts/prerender.mjs),
// so React hydrates it. In dev the root is empty, so it renders normally.
if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)
