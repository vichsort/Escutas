<script setup>
import { computed } from 'vue'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
import CalendarMonth from '@/components/me/CalendarMonth.vue'
import { MONTH_NAMES } from '@/constants/month_constants'
import IconButton from '@/components/ui/IconButton.vue'

const props = defineProps({
    month: { type: Number, required: true },
    year: { type: Number, required: true },
    calendar: { type: Object, default: () => ({}) }
})

const emit = defineEmits(['update:month', 'update:year'])

const label = computed(() => `${MONTH_NAMES[props.month - 1]} ${props.year}`)

const prev = () => {
    if (props.month === 1) {
        emit('update:month', 12)
        emit('update:year', props.year - 1)
    } else {
        emit('update:month', props.month - 1)
    }
}

const next = () => {
    if (props.month === 12) {
        emit('update:month', 1)
        emit('update:year', props.year + 1)
    } else {
        emit('update:month', props.month + 1)
    }
}
</script>

<template>
    <div class="space-y-6">
        <!-- Navegação -->
        <div class="flex items-center justify-between">
            <IconButton @click="prev">
                <ChevronLeft :size="18" />
            </IconButton>

            <span class="text-sm font-bold text-ink tracking-wide">
                {{ label }}
            </span>

            <IconButton @click="next">
                <ChevronRight :size="18" />
            </IconButton>
        </div>

        <!-- Título do mês -->
        <slot name="title" />

        <!-- Grid do mês -->
        <CalendarMonth :month="month" :year="year" :calendar="calendar" />
    </div>
</template>