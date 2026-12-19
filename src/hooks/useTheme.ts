import { useCallback, useState } from 'react'
import { applyTheme, getStoredTheme, persistTheme, type Theme } from '../lib/theme'

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => getStoredTheme())

  const setThemeAndApply = useCallback((next: Theme) => {
    setTheme(next)
    applyTheme(next)
    persistTheme(next)
  }, [])

  const toggleTheme = useCallback(() => {
    setThemeAndApply(theme === 'dark' ? 'light' : 'dark')
  }, [theme, setThemeAndApply])

  return { theme, toggleTheme, setTheme: setThemeAndApply }
}