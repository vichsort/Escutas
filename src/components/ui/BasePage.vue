<script setup>
/** Largura e margens de uma tela. Os valores ficam em style.css */
defineProps({
    size: {
        type: String,
        default: 'wide',
        validator: (value) => ['narrow', 'medium', 'wide'].includes(value)
    }
})

const SIZE_CLASSES = {
    narrow: 'max-w-page-narrow px-page-narrow-x py-page-narrow-y',
    medium: 'max-w-page-medium px-page-x py-page-y',
    wide: 'max-w-page-wide px-page-x py-page-y'
}
</script>

<template>
    <div class="mx-auto" :class="SIZE_CLASSES[size]">
        <slot />
    </div>
</template>
