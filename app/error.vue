<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()

useHead({
  title: `${props.error.statusCode || 404} · 页面未找到 · FDE 汇总站`,
})

function goHome() {
  clearError({ redirect: '/' })
}
</script>

<template>
  <main class="error-page">
    <div class="error-card">
      <span class="error-code">{{ props.error.statusCode || 404 }}</span>
      <h1>页面走丢了</h1>
      <p>这个地址没有对应的内容，回到汇总首页继续浏览吧。</p>
      <button type="button" class="error-btn" @click="goHome">返回首页</button>
    </div>
  </main>
</template>

<style scoped>
.error-page {
  display: grid;
  place-items: center;
  min-height: 100vh;
  padding: 24px;
  font-family: var(--font-sans);
  background: var(--apple-bg);
  color: var(--apple-label);
  -webkit-font-smoothing: antialiased;
}

.error-card {
  width: min(420px, 100%);
  padding: 36px 28px;
  border-radius: 24px;
  border: 0;
  background: var(--apple-bg-elevated);
  box-shadow: var(--apple-shadow-2);
  text-align: center;
}

.error-code {
  display: inline-grid;
  place-items: center;
  min-width: 76px;
  height: 76px;
  padding: 0 14px;
  border-radius: 20px;
  background: color-mix(in srgb, var(--apple-blue) 12%, transparent);
  color: var(--apple-blue);
  font-family: var(--font-mono);
  font-size: 28px;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.error-card h1 {
  margin: 18px 0 0;
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.error-card p {
  margin: 8px 0 0;
  color: var(--apple-label-2);
  font-size: 14px;
  line-height: 1.6;
}

.error-btn {
  margin-top: 22px;
  height: 40px;
  padding: 0 20px;
  border: 0;
  border-radius: 999px;
  background: var(--apple-blue);
  color: #fff;
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition:
    filter 0.16s ease,
    transform 0.16s ease;
}

.error-btn:hover {
  filter: brightness(1.06);
}

.error-btn:active {
  transform: scale(0.98);
}
</style>
