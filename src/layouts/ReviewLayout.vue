<script setup>
</script>

<template>
  <div
    class="h-screen w-full overflow-hidden bg-canvas text-ink transition-colors duration-300">
    <main class="h-full overflow-y-auto relative bg-canvas">
      <div class="min-h-full">
        <slot />
      </div>
    </main>
  </div>
</template>