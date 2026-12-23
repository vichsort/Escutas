<script setup>
import BaseButton from '@/components/ui/BaseButton.vue'
import SectionTitle from '@/components/ui/SectionTitle.vue'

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
            <SectionTitle variant="heading" :icon="icon">
                {{ title }}
            </SectionTitle>
            <p v-if="description" class="text-sm text-ink-muted mt-1">{{ description }}</p>
        </div>

        <div v-if="error" class="flex flex-wrap items-center gap-3" role="alert">
            <p class="text-sm text-danger">{{ error }}</p>
            <BaseButton variant="secondary" size="sm" @click="$emit('retry')">
                Tentar de novo
            </BaseButton>
        </div>

        <slot v-if="items.length" />
        <slot v-else-if="isLoading" name="skeleton">
            <p class="text-sm text-ink-muted italic">Carregando...</p>
        </slot>
        <p v-else-if="!error" class="text-sm text-ink-muted italic">{{ emptyText }}</p>
    </section>
</template>
