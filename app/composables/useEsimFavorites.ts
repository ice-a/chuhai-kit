export function useEsimFavorites() {
  const store = useFavorites()

  return {
    favorites: computed(() => store.favorites.value.esim),
    load: store.load,
    toggle: (id: string) => store.toggle('esim', id),
    isFavorite: (id: string) => store.isFavorite('esim', id),
  }
}
