<script setup lang="ts">
import { formatDate } from '~/lib/vps/format'

const data = useVpsDeals()
const linkStatus = useVpsLinkStatus()

const linkSummary = computed(() => linkStatus.summary)
const linkDate = computed(() => linkStatus.date || formatDate(linkStatus.generatedAt))
</script>

<template>
  <footer class="foot">
    <div class="foot-block">
      <h4>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 3 2.5 20h19L12 3Z" />
          <path d="M12 9v5M12 17h.01" />
        </svg>
        避坑清单
      </h4>
      <ol class="pitfalls">
        <li v-for="p in data.pitfalls" :key="p">{{ p }}</li>
      </ol>
    </div>
    <p class="foot-src">
      来源为各商家官网 / 官方文档（每卡附链接），<time>{{ data.updatedAt }}</time> 核查；
      标「未核到 / 第三方」的价格下单前复核。
    </p>
    <p class="foot-links">
      链接每日自动核查（最近 {{ linkDate }}）：正常 {{ linkSummary.ok }} · 访问受限
      {{ linkSummary.restricted }} · 失效 {{ linkSummary.dead }} · 无法访问 {{ linkSummary.error }}。
      403 / 超时多为站点防爬或网络波动，不代表链接失效，点击仍可打开官网。
    </p>
  </footer>
</template>
