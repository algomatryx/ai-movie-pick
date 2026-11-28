import { useEffect, useState } from "react"

export type Theme = "light" | "dark" | "system"

const STORAGE_KEY = "theme"
const media = () => window.matchMedia("(prefers-color-scheme: dark)")

function readTheme(): Theme {
  try {
    const t = localStorage.getItem(STORAGE_KEY)
    if (t === "light" || t === "dark") return t
  } catch {
    // storage unavailable (private mode etc.)
  }
  return "system"
}

function apply(theme: Theme) {
  const dark = theme === "dark" || (theme === "system" && media().matches)
  document.documentElement.classList.toggle("dark", dark)
}

export function useTheme() {
  // Starts as "system" so the prerendered HTML and the first client render
  // match (no hydration mismatch). The real saved theme is read after mount;
  // the inline script in index.html already applied it, so there is no flash.
  const [theme, setTheme] = useState<Theme>("system")
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    // Intentional: localStorage can only be read after hydration (see above).
    // eslint-disable-next-line react/set-state-in-effect
    setTheme(readTheme())
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (!loaded) return
    apply(theme)
    try {
      if (theme === "system") localStorage.removeItem(STORAGE_KEY)
      else localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      // ignore
    }
    if (theme !== "system") return
    const mq = media()
    const onChange = () => apply("system")
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
  }, [theme, loaded])

  return { theme, setTheme }
}
