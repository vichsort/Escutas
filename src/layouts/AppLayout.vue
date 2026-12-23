<script setup>
import AppSidebar from '@/components/layout/AppSidebar.vue'
</script>

<template>
  <div
    class="flex h-screen w-full overflow-hidden bg-canvas text-ink transition-colors duration-300">

    <AppSidebar />

    <main class="flex-1 overflow-y-auto relative bg-canvas">
      <div class="min-h-full">
        <slot />
      </div>
    </main>

  </div>
</template>