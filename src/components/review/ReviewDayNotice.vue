<script setup>
import { CalendarDays } from 'lucide-vue-next'
import { formatDay } from '@/utils/formatters'

// Aviso de que a review vai para um dia escolhido no calendário, e não para hoje
defineProps({
    day: { type: String, required: true } // aaaa-mm-dd
})

defineEmits(['clear'])
</script>

<template>
    <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-muted">
        <CalendarDays :size="16" class="text-ink-subtle" />
        <span>Review do dia <strong class="font-bold text-ink">{{ formatDay(day) }}</strong></span>
        <button type="button" class="underline hover:text-ink" @click="$emit('clear')">Usar a data de hoje</button>
    </div>
</template>
