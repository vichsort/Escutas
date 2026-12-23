<script setup>
defineProps({
    // 'label': pequeno, em maiúsculas. 'heading': título de uma seção de destaque
    variant: {
        type: String,
        default: 'label',
        validator: (value) => ['label', 'heading'].includes(value)
    },
    as: { type: String, default: 'h2' },
    danger: Boolean,
    icon: { type: [Object, Function], default: null }
})
</script>

<template>
    <component :is="as" :class="[
        variant === 'heading'
            ? 'text-section font-bold'
            : 'text-xs font-bold uppercase tracking-widest',
        danger ? 'text-danger' : variant === 'heading' ? 'text-ink' : 'text-ink-muted',
        { 'flex items-center gap-2': icon }
    ]">
        <component :is="icon" v-if="icon" :size="variant === 'heading' ? 20 : 16" class="flex-shrink-0"
            :class="{ 'text-primary': variant === 'heading' }" />
        <slot />
    </component>
</template>
