<script setup>
import BaseButton from '@/components/ui/BaseButton.vue'

defineProps({
    title: { type: String, required: true },
    description: { type: String, default: '' },
    icon: { type: [Object, Function], required: true },
    items: { type: Array, required: true },
    isLoading: { type: Boolean, default: false },
    error: { type: String, default: null },
    emptyText: { type: String, required: true }
})

defineEmits(['retry'])
</script>

<template>
    <section class="space-y-4 min-w-0">
        <div>
            <h2 class="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <component :is="icon" :size="20" class="text-primary flex-shrink-0" />
                {{ title }}
            </h2>
            <p v-if="description" class="text-sm text-gray-500 dark:text-gray-400 mt-1">{{ description }}</p>
        </div>

        <div v-if="error" class="flex flex-wrap items-center gap-3" role="alert">
            <p class="text-sm text-red-600 dark:text-red-400">{{ error }}</p>
            <BaseButton variant="secondary" class="!px-4 !py-1.5 text-sm" @click="$emit('retry')">
                Tentar de novo
            </BaseButton>
        </div>

        <slot v-if="items.length" />
        <slot v-else-if="isLoading" name="skeleton">
            <p class="text-sm text-gray-500 dark:text-gray-400 italic">Carregando...</p>
        </slot>
        <p v-else-if="!error" class="text-sm text-gray-500 dark:text-gray-400 italic">{{ emptyText }}</p>
    </section>
</template>
