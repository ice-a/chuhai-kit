export function useGlobalSearch() {
  const open = useState<boolean>('chuhai-search-open', () => false)

  function openSearch() {
    open.value = true
  }

  function closeSearch() {
    open.value = false
  }

  function toggleSearch() {
    open.value = !open.value
  }

  return { open, openSearch, closeSearch, toggleSearch }
}
