<script setup>
import { computed, ref } from 'vue'
import { getToday, toDay } from '@/utils/formatters'
import CalendarDay from '@/components/me/CalendarDay.vue'

const props = defineProps({
    month: { type: Number, required: true }, // 1-12
    year: { type: Number, required: true },
    calendar: { type: Object, default: () => ({}) }, // { "3": [...], "17": [...] }
    isLoading: { type: Boolean, default: false },
    editable: { type: Boolean, default: false },
    // Mudança esperando a confirmação: { review, to }, com `to` em aaaa-mm-dd
    pendingMove: { type: Object, default: null }
})

const emit = defineEmits([
    'day-menu', // (dia, reviews, evento)
    'move' // { review, from, to }
])

const daysInMonth = computed(() => new Date(props.year, props.month, 0).getDate())
const firstDayOfWeek = computed(() => new Date(props.year, props.month - 1, 1).getDay()) // 0 = domingo

const days = computed(() => {
    const today = getToday()
    return Array.from({ length: daysInMonth.value }, (_, i) => {
        const date = toDay(props.year, props.month, i + 1)
        return {
            day: i + 1,
            date,
            reviews: props.calendar[String(i + 1)] || [],
            isEditable: props.editable && date <= today
        }
    })
})

const WEEK_DAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

// - - - Arrastar um álbum para outro dia - - -

const dragged = ref(null) // { review, from }
const overDate = ref(null)

const canDrop = (cell) => !!dragged.value && cell.isEditable && cell.date !== dragged.value.from

const incomingFor = (cell) => {
    if (dragged.value && overDate.value === cell.date) return dragged.value.review
    return props.pendingMove?.to === cell.date ? props.pendingMove.review : null
}

const handleDragOver = (event, cell) => {
    if (!canDrop(cell)) return
    event.preventDefault() // sem isto, o navegador não deixa soltar
    event.dataTransfer.dropEffect = 'move'
    overDate.value = cell.date
}

const handleDragLeave = (event, cell) => {
    // Passar por cima de um filho da célula também dispara dragleave
    if (event.currentTarget.contains(event.relatedTarget)) return
    if (overDate.value === cell.date) overDate.value = null
}

const handleDrop = (event, cell) => {
    if (!canDrop(cell)) return
    event.preventDefault()
    emit('move', { ...dragged.value, to: cell.date })
    endDrag()
}

const endDrag = () => {
    dragged.value = null
    overDate.value = null
}
</script>

<template>
    <div class="space-y-3">
        <!-- Cabeçalho dos dias da semana -->
        <div class="grid grid-cols-7 gap-1">
            <div v-for="label in WEEK_DAYS" :key="label"
                class="text-center text-micro font-bold uppercase tracking-widest text-ink-faint py-1">
                {{ label }}
            </div>
        </div>

        <!-- Grid dos dias -->
        <div class="grid grid-cols-7 gap-1" :aria-busy="isLoading">
            <!-- Células vazias antes do dia 1 -->
            <div v-for="i in firstDayOfWeek" :key="`vazia-${i}`" />

            <!-- A key leva o mês: a capa escolhida num dia não passa para o mesmo dia de outro mês -->
            <CalendarDay v-for="cell in days" :key="cell.date" :day="cell.day" :reviews="cell.reviews"
                :is-loading="isLoading" :editable="cell.isEditable" :incoming="incomingFor(cell)"
                @menu="emit('day-menu', cell.date, cell.reviews, $event)"
                @drag-review="dragged = { review: $event, from: cell.date }" @dragend="endDrag"
                @dragenter="handleDragOver($event, cell)" @dragover="handleDragOver($event, cell)"
                @dragleave="handleDragLeave($event, cell)"
                @drop="handleDrop($event, cell)" />
        </div>
    </div>
</template>
