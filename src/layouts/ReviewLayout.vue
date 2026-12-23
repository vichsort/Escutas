<script setup>
</script>

<template>
  <div
    class="h-screen w-full overflow-hidden bg-background-light dark:bg-black text-gray-900 dark:text-white transition-colors duration-300">
    <main class="h-full overflow-y-auto relative bg-background-light dark:bg-background-dark">
      <div class="min-h-full">
        <slot />
      </div>
    </main>
  </div>
</template>