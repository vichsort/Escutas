<script setup>
import { computed } from 'vue'
import { Disc } from 'lucide-vue-next'
import CalendarMonth from '@/components/me/CalendarMonth.vue'
import { MONTH_NAMES } from '@/constants/month_constants'
import { APP_DOMAIN } from '@/constants/brand_constants'

// Só existe para virar imagem (utils/export_image.js, que dobra o tamanho)
const props = defineProps({
    format: { type: String, required: true, validator: value => ['vertical', 'grid'].includes(value) },
    month: { type: Number, required: true }, // 1-12
    year: { type: Number, required: true },
    calendar: { type: Object, required: true }, // só com o que pode ser publicado
    userName: { type: String, required: true }
})

const WEEK_DAYS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']

const monthName = computed(() => MONTH_NAMES[props.month - 1])
const total = computed(() => Object.values(props.calendar).flat().length)
const totalLabel = computed(() => total.value === 1 ? '1 álbum avaliado' : `${total.value} álbuns avaliados`)

const offset = computed(() => new Date(props.year, props.month - 1, 1).getDay())
const days = computed(() => {
    const count = new Date(props.year, props.month, 0).getDate()
    return Array.from({ length: count }, (_, i) => {
        const reviews = props.calendar[String(i + 1)] ?? []
        // A mesma capa que o calendário mostra primeiro: a de maior nota
        const best = [...reviews].sort((a, b) => b.average_score - a.average_score)[0]
        return { day: i + 1, best, hasReview: reviews.length > 0 }
    })
})
</script>

<template>
    <!-- 540x960 vira 1080x1920. As margens de cima e de baixo ficam livres para a interface dos stories -->
    <div v-if="format === 'vertical'"
        class="w-[540px] h-[960px] px-8 py-[120px] box-border flex flex-col justify-between bg-canvas text-ink">
        <div>
            <p class="text-xl font-medium leading-normal text-ink-muted">{{ year }}</p>
            <h2 class="text-6xl font-bold leading-tight">{{ monthName }}</h2>
            <p class="text-lg leading-normal text-ink-muted">{{ totalLabel }}</p>
        </div>

        <div class="space-y-1.5">
            <div class="grid grid-cols-7 gap-1.5">
                <span v-for="(label, i) in WEEK_DAYS" :key="i"
                    class="text-center text-xs font-bold leading-normal text-ink-muted">{{ label }}</span>
            </div>
            <div class="grid grid-cols-7 gap-1.5">
                <div v-for="n in offset" :key="`vazio-${n}`" />
                <div v-for="cell in days" :key="cell.day"
                    class="relative aspect-square rounded-control overflow-hidden flex items-center justify-center"
                    :class="cell.hasReview ? 'bg-fill-strong' : 'bg-fill'">
                    <img v-if="cell.best?.cover_url" :src="cell.best.cover_url" alt="" crossorigin="anonymous"
                        class="w-full h-full object-cover" />
                    <Disc v-else-if="cell.hasReview" :size="26" class="text-ink-muted" />
                    <span v-else class="text-sm font-medium leading-normal text-ink-faint">{{ cell.day }}</span>
                </div>
            </div>
        </div>

        <div class="flex justify-between items-center gap-6 text-base leading-normal">
            <span class="font-bold shrink-0 pb-1">{{ APP_DOMAIN }}</span>
            <span class="truncate min-w-0 pb-1 text-ink-muted">{{ userName }}</span>
        </div>
    </div>

    <div v-else class="w-[672px] p-8 box-border space-y-6 bg-canvas text-ink">
        <h2 class="text-xl font-bold leading-normal">{{ monthName }} {{ year }}</h2>
        <CalendarMonth :month="month" :year="year" :calendar="calendar" />
        <div class="flex justify-between items-center gap-6 text-sm leading-normal">
            <span class="font-bold shrink-0 pb-1">{{ APP_DOMAIN }}</span>
            <span class="truncate min-w-0 pb-1 text-ink-muted">{{ userName }}</span>
        </div>
    </div>
</template>
