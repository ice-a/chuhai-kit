<script setup lang="ts">
import type { SiteKey } from '~/lib/portal/parse'
import { feedbackUrl } from '~/lib/portal/sites'

const props = defineProps<{ site: SiteKey; name: string; url: string; label?: string }>()
</script>

<template>
  <a
    class="feedback-link"
    :href="feedbackUrl(props.site, props.name, props.url)"
    target="_blank"
    rel="noopener noreferrer"
    :title="`反馈 ${props.name} 的信息有误（打开 GitHub Issue）`"
  >
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.9"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M4 22V4" />
      <path d="M4 4h12l-2 4 2 4H4" />
    </svg>
    <span>{{ props.label ?? '纠错' }}</span>
  </a>
</template>

<style scoped>
.feedback-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 4px;
  border-radius: 6px;
  color: var(--apple-label-3);
  font-size: 11.5px;
  font-weight: 500;
  line-height: 1.5;
  text-decoration: none;
  white-space: nowrap;
  transition: color 0.15s ease;
}

.feedback-link:hover {
  color: var(--apple-blue);
}

.feedback-link svg {
  width: 12px;
  height: 12px;
  flex: none;
}
</style>
