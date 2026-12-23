<script setup>
import { ref, watch } from 'vue'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { MONTH_NAMES } from '@/constants/month_constants'
import { getMonthYear } from '@/utils/formatters'

const props = defineProps({
    month: { type: Number, required: true },
    year: { type: Number, required: true }
})

const emit = defineEmits(['select'])

// O mesmo limite da API (CalendarQuery)
const MIN_YEAR = 1900

const now = getMonthYear()

// Passear pelos anos não troca o mês escolhido
const shownYear = ref(props.year)
watch(() => props.year, (year) => { shownYear.value = year })

const isSelected = (month) => month === props.month && shownYear.value === props.year
const isFuture = (month) => shownYear.value === now.year && month > now.month
</script>

<template>
    <div class="space-y-4">
        <div class="flex items-center justify-between -mx-2">
            <button type="button" aria-label="Ano anterior" :disabled="shownYear <= MIN_YEAR" @click="shownYear--"
                class="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-white/10 text-gray-500 dark:text-gray-400 transition-colors disabled:opacity-30 disabled:pointer-events-none">
                <ChevronLeft :size="18" />
            </button>
            <span class="text-sm font-bold text-gray-900 dark:text-white tracking-wide" aria-live="polite">{{ shownYear }}</span>
            <button type="button" aria-label="Próximo ano" :disabled="shownYear >= now.year" @click="shownYear++"
                class="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-white/10 text-gray-500 dark:text-gray-400 transition-colors disabled:opacity-30 disabled:pointer-events-none">
                <ChevronRight :size="18" />
            </button>
        </div>

        <div class="grid gap-2 grid-cols-[repeat(auto-fill,minmax(max(3.5rem,14%),1fr))]">
            <button v-for="(name, index) in MONTH_NAMES" :key="name" type="button" :aria-label="`${name} de ${shownYear}`"
                :aria-pressed="isSelected(index + 1)" :disabled="isFuture(index + 1)"
                @click="emit('select', { month: index + 1, year: shownYear })"
                class="py-2.5 rounded-xl text-sm font-medium border transition-colors disabled:opacity-40 disabled:pointer-events-none"
                :class="isSelected(index + 1)
                    ? 'bg-primary border-primary text-black font-bold'
                    : 'bg-white dark:bg-surfaceDark border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:border-primary dark:hover:border-primary'">
                {{ name.slice(0, 3) }}
            </button>
        </div>
    </div>
</template>
