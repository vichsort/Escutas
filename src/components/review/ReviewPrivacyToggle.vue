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
        <Lock :size="16" class="text-gray-400" />
        <span class="text-sm font-medium text-gray-500 dark:text-gray-400">Review privada</span>
        <BaseToggle variant="switch" aria-label="Review privada" :model-value="modelValue"
            @update:model-value="$emit('update:modelValue', $event)" />
    </div>
</template>
