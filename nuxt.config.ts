import tailwindcss from '@tailwindcss/vite'

const rawBase = process.env.NUXT_APP_BASE_URL || '/'
const baseURL = rawBase.endsWith('/') ? rawBase : `${rawBase}/`

const title = '出海补给站 · eSIM / 接码 / VPS / 港卡'
const description =
  '出海补给站：eSIM 全网汇总、接码雷达、便宜 VPS 全网汇总与港卡 / 国际卡汇总的统一入口，每天自动核查链接与公开价格并更新。'

export default defineNuxtConfig({
  compatibilityDate: '2026-12-28',
  devtools: { enabled: false },
  ssr: true,
  nitro: {
    preset: 'static',
    prerender: {
      crawlLinks: true,
      routes: ['/', '/esim', '/sms', '/vps', '/cards', '/changelog'],
    },
  },
  app: {
    baseURL,
    head: {
      htmlAttrs: { lang: 'zh-CN' },
      title,
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: description },
        { name: 'theme-color', content: '#f2f2f7' },
        { name: 'color-scheme', content: 'light dark' },
        { property: 'og:type', content: 'website' },
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
        { property: 'og:locale', content: 'zh_CN' },
        { name: 'twitter:card', content: 'summary' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: `${baseURL}favicon.svg` },
        { rel: 'manifest', href: `${baseURL}site.webmanifest` },
      ],
      script: [
        {
          key: 'theme-init',
          tagPosition: 'head',
          innerHTML:
            "(function(){try{var t=localStorage.getItem('fde-theme');if(t!=='light'&&t!=='dark'){t=localStorage.getItem('esim-theme')||localStorage.getItem('sms-radar:theme')}if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}var d=document.documentElement;d.dataset.theme=t;d.classList.toggle('dark',t==='dark')}catch(e){}})()",
        },
      ],
    },
  },
  css: [
    '~/assets/css/base.css',
    '~/assets/css/esim.css',
    '~/assets/css/sms.css',
    '~/assets/css/vps.css',
    '~/assets/css/cards.css',
  ],
  vite: {
    plugins: [tailwindcss()],
  },
  typescript: {
    strict: true,
    typeCheck: false,
  },
})
