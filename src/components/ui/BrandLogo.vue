<script setup>
// O único lugar em que a logo é desenhada. Também entra nas imagens exportadas
import { Headphones } from 'lucide-vue-next'

defineProps({
    // 'lg' é o destaque da janela de login
    size: {
        type: String,
        default: 'sm',
        validator: (value) => ['sm', 'lg'].includes(value)
    }
})
</script>

<template>
    <div class="flex flex-shrink-0 items-center justify-center" :class="size === 'lg'
        ? 'w-20 h-20 rounded-full bg-primary/10 text-primary'
        : 'w-8 h-8 rounded-control bg-primary text-on-primary shadow-raised shadow-primary/20'">
        <Headphones v-if="size === 'lg'" :size="40" />
        <Headphones v-else :size="18" fill="currentColor" />
    </div>
</template>
