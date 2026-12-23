<script setup>
defineProps({
    label: { type: String, required: true }
})
</script>

<template>
    <h4 class="pt-4 pb-1 px-2 text-xs font-bold uppercase tracking-widest text-gray-400">
        {{ label }}
    </h4>
</template>
