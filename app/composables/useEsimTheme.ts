export type Theme = 'light' | 'dark'

export function useEsimTheme() {
  const { theme, init, toggle } = useAppTheme()
  return { theme, init, toggle }
}
