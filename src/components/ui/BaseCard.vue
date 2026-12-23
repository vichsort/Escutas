<script setup>
defineProps({
    as: { type: String, default: 'div' }
})
</script>

<template>
    <component :is="as" class="p-card rounded-card bg-surface border border-line">
        <slot />
    </component>
</template>
