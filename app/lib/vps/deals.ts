import type { CategoryKey, LinkState } from '~/lib/types/vps'

export const CATEGORY_KEYS: CategoryKey[] = ['cheap', 'asia', 'cloud']

export const LINK_STATE_META: Record<
  LinkState,
  { label: string; tone: 'ok' | 'warn' | 'danger' | 'muted' }
> = {
  ok: { label: '链接正常', tone: 'ok' },
  restricted: { label: '访问受限', tone: 'warn' },
  dead: { label: '链接失效', tone: 'danger' },
  error: { label: '无法访问', tone: 'danger' },
  skipped: { label: '未检测', tone: 'muted' },
}
