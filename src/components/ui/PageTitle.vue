<script setup>
defineProps({
    // 'hero' é para o nome de um disco, artista, perfil ou do blog no topo da tela
    size: {
        type: String,
        default: 'page',
        validator: (value) => ['page', 'hero'].includes(value)
    },
    icon: { type: [Object, Function], default: null }
})
</script>

<template>
    <h1 class="text-ink break-words" :class="[
        size === 'hero' ? 'text-hero font-black tracking-tighter' : 'text-title font-bold',
        { 'flex items-center gap-3': icon }
    ]">
        <component :is="icon" v-if="icon" class="flex-shrink-0 text-primary" />
        <slot />
    </h1>
</template>
