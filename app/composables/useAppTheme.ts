export type AppTheme = 'light' | 'dark'

const STORAGE_KEY = 'fde-theme'

export function useAppTheme() {
  const theme = useState<AppTheme>('app-theme', () => 'light')
  const isDark = computed(() => theme.value === 'dark')

  function apply(next: AppTheme, persist = true) {
    theme.value = next
    if (!import.meta.client) return
    const root = document.documentElement
    root.dataset.theme = next
    root.classList.toggle('dark', next === 'dark')
    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, next)
      } catch {
        // storage can be unavailable in private mode
      }
    }
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', next === 'dark' ? '#000000' : '#f2f2f7')
  }

  function init() {
    if (!import.meta.client) return
    let saved: string | null = null
    try {
      saved = localStorage.getItem(STORAGE_KEY)
    } catch {
      saved = null
    }
    if (saved === 'light' || saved === 'dark') {
      apply(saved, false)
      return
    }
    const attr = document.documentElement.dataset.theme
    if (attr === 'light' || attr === 'dark') {
      apply(attr, false)
      return
    }
    apply(window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light', false)
  }

  function toggle() {
    apply(theme.value === 'dark' ? 'light' : 'dark')
  }

  return { theme, isDark, init, toggle, apply }
}
