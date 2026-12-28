<script setup lang="ts">
import type { Highlight } from '~/lib/types/vps'

const props = defineProps<{ highlight: Highlight }>()

const ICONS: Record<string, string> = {
  tag: '<path d="M20.6 13.4 12 22l-9-9V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z"/><circle cx="7.5" cy="7.5" r="1.2"/>',
  globe:
    '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18"/><path d="M12 3a14 14 0 0 0 0 18"/>',
  gift: '<path d="M20 12v9H4v-9"/><path d="M2 7h20v5H2z"/><path d="M12 22V7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7Z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7Z"/>',
  flag: '<path d="M5 21V4"/><path d="M5 4h11l-1.5 4L16 12H5"/>',
}

const icon = computed(() => {
  const title = props.highlight.title
  if (title.includes('年付')) return ICONS.tag
  if (title.includes('香港')) return ICONS.globe
  if (title.includes('免费')) return ICONS.gift
  if (title.includes('国内')) return ICONS.flag
  return ICONS.tag
})
</script>

<template>
  <div class="rec-card">
    <h3>
      <span class="rec-icon" aria-hidden="true">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
          v-html="icon"
        />
      </span>
      {{ highlight.title }}
    </h3>
    <p>{{ highlight.text }}</p>
  </div>
</template>
