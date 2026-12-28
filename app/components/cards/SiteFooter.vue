<script setup lang="ts">
const data = useCardsData()

const tips = [
  '开户条件、管理费与奖励以银行 / 平台最新公告为准，办理前先看官网条款。',
  '邀请码为推荐人提供，使用前请确认活动规则、奖励门槛与名额。',
  '港卡开户通常需要赴港；U 卡涉及加密资产，注意合规与风险。',
  '本页为人工整理，仅供参考，不构成开户、投资或税务建议。',
]
</script>

<template>
  <footer class="foot">
    <div class="foot-block">
      <h4>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8h.01M11 12h1v4h1" />
        </svg>
        开户前须知
      </h4>
      <ul class="foot-list">
        <li v-for="tip in tips" :key="tip">{{ tip }}</li>
      </ul>
    </div>
    <p class="foot-src">
      来源为各银行 / 平台官网（每张卡附链接），信息整理于 <time>{{ data.meta.lastUpdated }}</time>；
      管理费、利率与奖励随时可能调整，办理前请以官方页面为准。
    </p>
    <p class="foot-links">{{ data.meta.note }}</p>
  </footer>
</template>
