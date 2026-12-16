import { useLayoutEffect, useSyncExternalStore } from 'react'
import { useLocalStorage } from './useLocalStorage.js'

const media = window.matchMedia('(prefers-color-scheme: dark)')

function subscribe(onChange) {
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

/** Pilihan tema ('light' | 'dark' | 'system') dan hasil akhirnya, dipasang ke <html data-theme>. */
export function useTheme() {
  const [theme, setTheme] = useLocalStorage('dompetku:tampilan', 'light')
  const deviceIsDark = useSyncExternalStore(subscribe, () => media.matches)
  const isDark = theme === 'dark' || (theme === 'system' && deviceIsDark)

  // sebelum layar digambar, supaya perpindahan tema tidak berkedip
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light'
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', isDark ? '#0b1220' : '#f8fafc')
  }, [isDark])

  return { theme, isDark, setTheme }
}
