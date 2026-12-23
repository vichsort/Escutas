<script setup>
import { Lock } from 'lucide-vue-next'
import BaseToggle from '@/components/ui/BaseToggle.vue'

defineProps({
    modelValue: { type: Boolean, required: true }
})

defineEmits(['update:modelValue'])
</script>

<template>
    <div class="flex items-center gap-3">
        <Lock :size="16" class="text-ink-subtle" />
        <span class="text-sm font-medium text-ink-muted">Review privada</span>
        <BaseToggle variant="switch" aria-label="Review privada" :model-value="modelValue"
            @update:model-value="$emit('update:modelValue', $event)" />
    </div>
</template>
