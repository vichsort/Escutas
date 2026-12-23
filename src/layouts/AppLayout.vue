<script setup>
import AppSidebar from '@/components/layout/AppSidebar.vue'
</script>

<template>
  <div
    class="flex h-screen w-full overflow-hidden bg-background-light dark:bg-black text-gray-900 dark:text-white transition-colors duration-300">

    <AppSidebar />

    <main class="flex-1 overflow-y-auto relative bg-background-light dark:bg-background-dark">
      <div class="min-h-full">
        <slot />
      </div>
    </main>

  </div>
</template>