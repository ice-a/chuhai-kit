export function useVpsTheme() {
  const { theme, isDark, init, toggle } = useAppTheme()
  return { theme, isDark, init, toggle }
}
