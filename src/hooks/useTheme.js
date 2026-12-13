import { useCallback, useState } from 'react'

function initialTheme() {
  const current = document.documentElement.dataset.theme
  return current === 'dark' ? 'dark' : 'light'
}

export function useTheme() {
  const [theme, setTheme] = useState(initialTheme)

  const toggle = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark'
      document.documentElement.dataset.theme = next
      try {
        localStorage.setItem('theme', next)
      } catch {
        // Storage can be unavailable (private mode); the theme still applies for this session.
      }
      return next
    })
  }, [])

  return { theme, toggle }
}