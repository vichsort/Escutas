<script setup>
import { computed } from 'vue'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { MONTH_NAMES } from '@/constants/month_constants'
import { getMonthYear } from '@/utils/formatters'
import IconButton from '@/components/ui/IconButton.vue'

const props = defineProps({
    month: { type: Number, required: true },
    year: { type: Number, required: true }
})

const emit = defineEmits(['change']) // { month, year }

const label = computed(() => `${MONTH_NAMES[props.month - 1]} ${props.year}`)

// O calendário vai até o mês atual
const isLastMonth = computed(() => {
    const now = getMonthYear()
    return props.year > now.year || (props.year === now.year && props.month >= now.month)
})

const prev = () => emit('change', props.month === 1
    ? { month: 12, year: props.year - 1 }
    : { month: props.month - 1, year: props.year })

const next = () => emit('change', props.month === 12
    ? { month: 1, year: props.year + 1 }
    : { month: props.month + 1, year: props.year })
</script>

<template>
    <div class="space-y-6">
        <!-- Navegação -->
        <div class="flex items-center justify-between">
            <IconButton aria-label="Mês anterior" @click="prev">
                <ChevronLeft :size="18" />
            </IconButton>

            <span class="text-sm font-bold text-ink tracking-wide">
                {{ label }}
            </span>

            <IconButton aria-label="Próximo mês" :disabled="isLastMonth" @click="next">
                <ChevronRight :size="18" />
            </IconButton>
        </div>

        <!-- Título do mês -->
        <slot name="title" />

        <!-- Grid do mês -->
        <slot />
    </div>
</template>