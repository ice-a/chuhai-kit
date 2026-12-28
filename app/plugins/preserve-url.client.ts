export default defineNuxtPlugin({
  name: 'preserve-url-on-hydration',
  order: -25,
  setup(nuxtApp) {
    if (nuxtApp.payload?.prerenderedAt && (window.location.search || window.location.hash)) {
      delete nuxtApp.payload.path
    }
  },
})
