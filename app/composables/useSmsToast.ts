export interface ToastItem {
  id: number
  message: string
  tone: 'default' | 'success' | 'error'
}

export function useSmsToast() {
  const toasts = useState<ToastItem[]>('ui:toasts', () => [])

  function dismiss(id: number) {
    toasts.value = toasts.value.filter((toast) => toast.id !== id)
  }

  function show(message: string, tone: ToastItem['tone'] = 'default') {
    const id = Date.now() + Math.floor(Math.random() * 1000)
    toasts.value = [...toasts.value, { id, message, tone }]
    if (import.meta.client) {
      window.setTimeout(() => dismiss(id), 2800)
    }
  }

  return { toasts, show, dismiss }
}
