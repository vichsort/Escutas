<script setup>
import { Flame } from 'lucide-vue-next'

defineProps({
    streak: { type: Number, required: true }
})
</script>

<template>
    <div class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-streak/10 border border-streak/20">
        <Flame :size="14" fill="currentColor" stroke="none" class="text-streak" />
        <span class="text-xs font-bold text-streak">{{ streak }}</span>
    </div>
</template>