export function useFavoritesUI() {
  const open = useState<boolean>('chuhai-favorites-open', () => false)

  function openDrawer() {
    open.value = true
  }

  function closeDrawer() {
    open.value = false
  }

  function toggleDrawer() {
    open.value = !open.value
  }

  return { open, openDrawer, closeDrawer, toggleDrawer }
}
