<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { useIntervalFn } from '@vueuse/core'
import { ChevronDown, Download, ExternalLink, Loader2, Sparkles } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth_store'
import { useWrappedStore } from '@/stores/wrapped_store'
import { useToast } from '@/composables/useToast'
import { PLAYLIST_MESSAGES } from '@/constants/wrapped_constants'
import { downloadAsImage } from '@/utils/export_image'
import { getMonthYear } from '@/utils/formatters'
import { getUserName } from '@/utils/users'
import CalendarExportCard from '@/components/me/CalendarExportCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const POLL_INTERVAL = 5000

const FORMATS = [
    { id: 'vertical', label: 'Vertical', hint: 'Para os stories do Instagram' },
    { id: 'grid', label: 'Calendário', hint: 'A grade como aparece aqui' }
]

const props = defineProps({
    month: { type: Number, required: true }, // 1-12
    year: { type: Number, required: true },
    calendar: { type: Object, default: () => ({}) }
})

const authStore = useAuthStore()
const wrappedStore = useWrappedStore()
const { toastError } = useToast()

// - - - Wrapped - - -

const now = getMonthYear()
const isFuture = computed(() => props.year > now.year || (props.year === now.year && props.month > now.month))

const entry = computed(() => wrappedStore.getEntry(props.month, props.year))
const wrapped = computed(() => entry.value.wrapped)
const isBusy = computed(() => entry.value.isGenerating || !!wrapped.value?.is_generating)

const generateLabel = computed(() => {
    if (isBusy.value) return 'Gerando...'
    return wrapped.value?.playlist_url ? 'Atualizar wrapped' : 'Gerar wrapped'
})

const fetchWrapped = () => wrappedStore.fetchWrapped(props.month, props.year)
const generate = () => wrappedStore.generateWrapped(props.month, props.year)

watch(() => [props.month, props.year], () => {
    if (!isFuture.value) fetchWrapped()
}, { immediate: true })

// Outra aba está gerando: espera ela terminar
useIntervalFn(() => {
    if (wrapped.value?.is_generating && !entry.value.isGenerating && !entry.value.isLoading) fetchWrapped()
}, POLL_INTERVAL)

// - - - Exportar - - -

const isChoosing = ref(false)
const cardRef = ref(null)
const exportFormat = ref(null) // o card só é montado durante a exportação

// A imagem é para postar: as reviews privadas ficam de fora
const publicCalendar = computed(() => Object.fromEntries(
    Object.entries(props.calendar)
        .map(([day, reviews]) => [day, reviews.filter(review => !review.is_private)])
        .filter(([, reviews]) => reviews.length)
))
const canExport = computed(() => Object.keys(publicCalendar.value).length > 0)

const exportAs = async (format) => {
    if (exportFormat.value) return
    isChoosing.value = false
    exportFormat.value = format
    try {
        await nextTick()
        const month = String(props.month).padStart(2, '0')
        await downloadAsImage(cardRef.value, `calendario-${props.year}-${month}-${format}.png`)
    } catch (err) {
        console.error('Erro ao exportar o calendário:', err)
        toastError('Não foi possível gerar a imagem.')
    } finally {
        exportFormat.value = null
    }
}
</script>

<template>
    <section class="space-y-4" aria-label="Wrapped e exportação do mês">
        <div class="flex flex-wrap items-center gap-3">
            <BaseButton class="!px-5 !py-2.5 text-sm !text-black disabled:opacity-50 disabled:pointer-events-none"
                :disabled="isFuture || isBusy" @click="generate">
                <Loader2 v-if="isBusy" :size="16" class="animate-spin" />
                <Sparkles v-else :size="16" />
                {{ generateLabel }}
            </BaseButton>

            <BaseButton variant="secondary" :disabled="!canExport || !!exportFormat" :aria-expanded="isChoosing"
                class="!px-5 !py-2.5 text-sm disabled:opacity-50 disabled:pointer-events-none" @click="isChoosing = !isChoosing">
                <Download :size="16" />
                {{ exportFormat ? 'Exportando...' : 'Exportar' }}
                <ChevronDown :size="16" class="transition-transform" :class="{ 'rotate-180': isChoosing }" />
            </BaseButton>
        </div>

        <div v-if="isChoosing && canExport" class="grid gap-2 sm:grid-cols-2" role="group" aria-label="Formato da imagem">
            <button v-for="format in FORMATS" :key="format.id" type="button"
                class="text-left px-4 py-3 rounded-xl bg-white dark:bg-surfaceDark border border-gray-200 dark:border-gray-800 hover:border-primary dark:hover:border-primary transition-colors"
                @click="exportAs(format.id)">
                <span class="block text-sm font-medium text-gray-900 dark:text-white">{{ format.label }}</span>
                <span class="block text-xs text-gray-500 dark:text-gray-400">{{ format.hint }}</span>
            </button>
        </div>

        <p v-if="entry.generateError" class="text-sm text-red-600 dark:text-red-400" role="alert">
            {{ entry.generateError }}
        </p>
        <p v-else-if="entry.loadError" class="text-sm text-red-600 dark:text-red-400" role="alert">
            {{ entry.loadError }}
            <button type="button" class="underline" @click="fetchWrapped">Tentar de novo</button>
        </p>

        <div v-if="wrapped?.playlist_status && !isBusy" class="text-sm space-y-1" role="status">
            <a v-if="wrapped.playlist_url" :href="wrapped.playlist_url" target="_blank" rel="noopener noreferrer"
                class="inline-flex items-center gap-1.5 font-medium text-green-700 dark:text-primary hover:underline">
                Abrir playlist no Spotify
                <ExternalLink :size="14" />
            </a>
            <p class="text-gray-500 dark:text-gray-400">{{ PLAYLIST_MESSAGES[wrapped.playlist_status] }}</p>
        </div>
        <p v-else-if="!wrapped?.playlist_status && !isFuture" class="text-sm text-gray-500 dark:text-gray-400">
            O wrapped cria uma playlist pública no seu Spotify com a melhor faixa de cada álbum do mês.
            Reviews privadas ficam fora da playlist e da imagem.
        </p>

        <!-- Fora da tela, só enquanto a imagem é gerada -->
        <div v-if="exportFormat" class="fixed top-0 -left-[9999px]" aria-hidden="true">
            <div ref="cardRef">
                <CalendarExportCard :format="exportFormat" :month="month" :year="year" :calendar="publicCalendar"
                    :user-name="getUserName(authStore.user)" />
            </div>
        </div>
    </section>
</template>
