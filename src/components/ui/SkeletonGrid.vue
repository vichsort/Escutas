<template>
    <div v-if="viewMode === 'grid'" class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        <div v-for="i in count" :key="i" class="aspect-square bg-gray-200 dark:bg-surfaceDark rounded-2xl animate-pulse"></div>
    </div>
    <div v-else class="flex flex-col gap-2">
        <div v-for="i in count" :key="i" class="h-20 bg-gray-200 dark:bg-surfaceDark rounded-lg animate-pulse"></div>
    </div>
</template>

<script setup>
defineProps({
    count: { type: Number, default: 5 },
    viewMode: { type: String, default: 'grid' }
})
</script>
