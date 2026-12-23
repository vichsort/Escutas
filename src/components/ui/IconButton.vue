<script setup>
import { ref } from 'vue'

defineProps({
    variant: {
        type: String,
        default: 'default',
        validator: (value) => ['default', 'danger'].includes(value)
    }
})

const buttonRef = ref(null)

defineExpose({ focus: () => buttonRef.value?.focus() })
</script>

<template>
    <button ref="buttonRef" type="button"
        class="p-2 rounded-full flex-shrink-0 transition-colors text-ink-subtle hover:bg-hover disabled:opacity-30 disabled:pointer-events-none"
        :class="variant === 'danger' ? 'hover:text-danger' : 'hover:text-ink'">
        <slot />
    </button>
</template>
