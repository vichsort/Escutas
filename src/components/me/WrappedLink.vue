<script setup>
import { RouterLink } from 'vue-router'
import { ChevronRight, Sparkles } from 'lucide-vue-next'
</script>

<template>
    <RouterLink :to="{ name: 'me-wrapped' }"
        class="flex flex-wrap items-center gap-3 p-3 sm:p-4 rounded-2xl bg-white dark:bg-surfaceDark border border-gray-200 dark:border-gray-800 hover:border-primary dark:hover:border-primary transition-colors">
        <Sparkles :size="20" class="text-primary flex-shrink-0" />
        <span class="flex-1 min-w-[min(8rem,100%)]">
            <span class="block text-sm font-bold text-gray-900 dark:text-white">Wrapped do mês</span>
            <span class="block text-sm text-gray-500 dark:text-gray-400">
                Uma playlist e um rascunho de post com as suas reviews.
            </span>
        </span>
        <ChevronRight :size="18" class="text-gray-400 flex-shrink-0" />
    </RouterLink>
</template>
