<template>
  <footer class="mx-auto mt-12 max-w-6xl px-4 pb-10 sm:px-6">
    <div class="rounded-[24px] border border-line bg-surface p-6 shadow-card sm:p-8">
      <div class="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div class="max-w-md">
          <SmsAppLogo />
          <p class="mt-3 text-xs leading-relaxed text-ink-3">
            纯静态站点，数据每日自动刷新；可部署于 GitHub Pages、Vercel 或 Cloudflare Pages。
            页面内容仅供参考，不构成任何购买建议。
          </p>
        </div>
        <div class="flex flex-col gap-3 sm:items-end">
          <nav class="flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium text-ink-2" aria-label="页脚导航">
            <a v-for="item in SITE.nav" :key="item.href" :href="item.href" class="hover:text-ink">
              {{ item.label }}
            </a>
            <NuxtLink to="/" class="hover:text-ink">出海补给站</NuxtLink>
          </nav>
          <a
            href="#top"
            class="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-3 py-1.5 text-xs font-medium text-ink-2 transition-colors hover:text-ink"
          >
            <ArrowUp class="h-3.5 w-3.5" />
            回到顶部
          </a>
        </div>
      </div>

      <div
        class="mt-8 flex flex-col gap-2 border-t border-line pt-5 text-[11.5px] text-ink-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <p>© {{ year }} {{ SITE.name }} · 数据仅供参考，请遵守当地法律法规</p>
        <p class="tabular">
          最近更新：{{ formatDateTime(lastUpdated) }} · 人工价格核查：{{ priceCheckedAt }}
        </p>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { ArrowUp } from 'lucide-vue-next'
import { formatDateTime } from '~/lib/sms/format'
import { SITE } from '~/lib/sms/site'

defineProps<{
  lastUpdated: string | null
  priceCheckedAt: string
}>()

const year = new Date().getFullYear()
</script>
