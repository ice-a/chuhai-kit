const STORAGE_KEY = 'esim-favorites'

export function useEsimFavorites() {
  const favorites = useState<string[]>('esim-favorites', () => [])
  const loaded = useState<boolean>('esim-favorites-loaded', () => false)

  function load() {
    if (!import.meta.client || loaded.value) return
    loaded.value = true
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
      if (Array.isArray(raw)) {
        favorites.value = raw.filter((item): item is string => typeof item === 'string')
      }
    } catch {
      favorites.value = []
    }
  }

  function persist() {
    if (!import.meta.client) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites.value))
    } catch {
      // ignore storage failures
    }
  }

  function toggle(id: string) {
    favorites.value = favorites.value.includes(id)
      ? favorites.value.filter((item) => item !== id)
      : [...favorites.value, id]
    persist()
  }

  function isFavorite(id: string) {
    return favorites.value.includes(id)
  }

  return { favorites, load, toggle, isFavorite }
}
