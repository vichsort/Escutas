<script setup>
import { RouterLink } from 'vue-router'

defineProps({
    variant: {
        type: String,
        default: 'primary',
        validator: (value) => ['primary', 'secondary', 'ghost', 'danger', 'danger-ghost'].includes(value)
    },
    size: {
        type: String,
        default: 'lg',
        validator: (value) => ['sm', 'md', 'lg'].includes(value)
    },
    block: Boolean,
    // Com destino, vira um link com a mesma aparência
    to: { type: [String, Object], default: null }
})

const VARIANT_CLASSES = {
    primary: 'bg-primary text-on-primary hover:brightness-110 shadow-raised shadow-primary/20 border border-transparent',
    secondary: 'bg-surface text-ink border border-line hover:bg-surface-hover',
    ghost: 'text-ink-soft border border-transparent hover:bg-hover',
    danger: 'bg-danger-fill text-on-danger border border-transparent hover:bg-danger-fill-hover',
    'danger-ghost': 'text-danger border border-transparent hover:bg-hover'
}

const SIZE_CLASSES = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-6 py-3 text-base'
}
</script>

<template>
    <component :is="to ? RouterLink : 'button'" v-bind="to ? { to } : {}"
        class="rounded-full font-medium transition-all duration-200 active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50 disabled:pointer-events-none"
        :class="[VARIANT_CLASSES[variant], SIZE_CLASSES[size], { 'w-full': block }]">
        <slot />
    </component>
</template>
