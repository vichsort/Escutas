<script setup>
import { computed, onMounted, shallowRef, watch } from 'vue'
import { useRoute, RouterView } from 'vue-router'
import ToastContainer from '@/components/layout/ToastContainer.vue'
import GlobalLoader from '@/components/ui/GlobalLoader.vue'
import AppLayout from '@/layouts/AppLayout.vue'
import ReviewLayout from '@/layouts/ReviewLayout.vue'
import { useAuthStore } from '@/stores/auth_store'
import { usePreferencesStore } from '@/stores/preferences_store'

const authStore = useAuthStore()

onMounted(() => {
  authStore.initAuth().catch((e) => console.error('Falha ao iniciar a sessão:', e))
})

const route = useRoute()
usePreferencesStore() // aplica o tema em todas as telas

const layouts = {
  review: ReviewLayout,
}

const currentLayout = shallowRef(AppLayout)

watch(
  () => route.meta.layout,
  (layout) => {
    currentLayout.value = layouts[layout] ?? AppLayout
  },
  { immediate: true }
)
</script>

<template>
  <ToastContainer />
  <GlobalLoader />

  <component :is="currentLayout">
    <RouterView />
  </component>
</template>

<style scoped>
.layout-slide-enter-active,
.layout-slide-leave-active {
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.layout-slide-enter-from {
  opacity: 0;
  transform: translateX(30px);
}

.layout-slide-leave-to {
  opacity: 0;
  transform: translateX(-30px);
}
</style>