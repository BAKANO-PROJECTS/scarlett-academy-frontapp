<script setup lang="ts">
import { RouterLink } from 'vue-router'
import BrandWordmark from '@/components/ui/BrandWordmark.vue'
import { INSTAGRAM_URL } from '@/config/site'
</script>
<template>
  <footer class="site-footer">
    <div class="site-footer__top"><RouterLink :to="{ name: 'home' }" aria-label="Lett’s by Scarlett Córdova, inicio"><BrandWordmark size="md" /></RouterLink><p>Entrena con Scarlett.</p><a :href="INSTAGRAM_URL" target="_blank" rel="noopener noreferrer">Scarlett en Instagram ↗</a></div>
    <div class="site-footer__bottom"><span>© {{ new Date().getFullYear() }} Scarlett Córdova</span><nav aria-label="Enlaces del sitio"><a href="mailto:team@scarlettcordova.com">team@scarlettcordova.com</a><RouterLink :to="{ name: 'terms' }">Términos</RouterLink><RouterLink :to="{ name: 'privacy-policy' }">Privacidad</RouterLink><RouterLink :to="{ name: 'legal-notice' }">Aviso legal</RouterLink><RouterLink :to="{ name: 'login' }">Mi cuenta ↗</RouterLink></nav></div>
  </footer>
</template>
<style scoped lang="scss">
.site-footer { padding: 3.5rem 6% calc(5.5rem + env(safe-area-inset-bottom)); background: $lpb-vino; color: $lpb-paper; }
.site-footer__top, .site-footer__bottom { max-width: 1280px; margin-inline: auto; display: flex; justify-content: space-between; align-items: center; gap: 2rem; }
.site-footer__top { padding-bottom: 3rem; p { font-family: $font-display; font-size: 1.2rem; font-style: italic; color: rgba($lpb-paper, .6); } > a:last-child { font-size: .8rem; } }
.site-footer__bottom { padding-top: 1.6rem; font-size: .7rem; color: rgba($lpb-paper, .6); nav { display: flex; gap: 2rem; flex-wrap: wrap; } }
.site-footer a:hover { color: $lpb-gold; }
.site-footer a:focus-visible { outline: 2px solid $lpb-gold; outline-offset: 5px; }
@media (max-width: 700px) { .site-footer__top, .site-footer__bottom { flex-direction: column; align-items: flex-start; gap: 1.5rem; } .site-footer__bottom nav { gap: 1.5rem; } }
</style>
