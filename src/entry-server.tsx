// Used only at build time by scripts/prerender.mjs to render the page to
// static HTML, so crawlers and AI bots that don't run JavaScript see the content.
import { StrictMode } from "react"
import { renderToString } from "react-dom/server"

import App from "./App"

export function render(): string {
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>
  )
}
