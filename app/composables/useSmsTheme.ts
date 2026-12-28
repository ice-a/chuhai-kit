export function useSmsTheme() {
  const { isDark, init, toggle } = useAppTheme()
  return { isDark, toggleTheme: toggle, syncThemeFromDom: init }
}
