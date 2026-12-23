<script setup>
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useIntervalFn } from '@vueuse/core'
import { ChevronLeft, ExternalLink, FilePen, ListMusic, Loader2, Sparkles } from 'lucide-vue-next'
import { useWrappedStore } from '@/stores/wrapped_store'
import { MONTH_NAMES } from '@/constants/month_constants'
import { PLAYLIST_MESSAGES, POST_ACTION_MESSAGES } from '@/constants/wrapped_constants'
import { formatDate, getMonthYear } from '@/utils/formatters'
import MonthPicker from '@/components/me/MonthPicker.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const POLL_INTERVAL = 5000

const route = useRoute()
const router = useRouter()
const wrappedStore = useWrappedStore()

const now = getMonthYear()
const lastMonth = now.month === 1 ? { month: 12, year: now.year - 1 } : { month: now.month - 1, year: now.year }

// O mês fica na URL, para voltar do editor no mesmo lugar. Sem ele, o último que já terminou
const selected = computed(() => {
    const month = Number(route.query.month)
    const year = Number(route.query.year)
    const isValid = Number.isInteger(month) && Number.isInteger(year) && month >= 1 && month <= 12
        && year >= 1900 && (year < now.year || (year === now.year && month <= now.month))
    return isValid ? { month, year } : lastMonth
})

const label = computed(() => `${MONTH_NAMES[selected.value.month - 1]} de ${selected.value.year}`)
const isCurrentMonth = computed(() => selected.value.month === now.month && selected.value.year === now.year)

const entry = computed(() => wrappedStore.getEntry(selected.value.month, selected.value.year))
const wrapped = computed(() => entry.value.wrapped)
const isGenerated = computed(() => !!wrapped.value?.generated_at)
const isPublished = computed(() => wrapped.value?.post_status === 'PUBLISHED')
const isElsewhere = computed(() => !entry.value.isGenerating && !!wrapped.value?.is_generating)
const isBusy = computed(() => entry.value.isGenerating || isElsewhere.value)

const postHint = computed(() => {
    if (!wrapped.value?.post_id) return 'Você excluiu o post deste mês.'
    return isPublished.value ? 'Já está no blog, aberto a todos.' : 'Só você vê. Edite e publique quando quiser.'
})

const regenerateHint = computed(() => {
    if (!wrapped.value?.post_id) return 'Gerar de novo cria outro rascunho e aproveita a mesma playlist.'
    if (isPublished.value) return 'Gerar de novo atualiza só a playlist. O post publicado não muda.'
    return 'Gerar de novo atualiza a playlist e refaz o rascunho, a não ser que você já o tenha editado.'
})

const fetchSelected = () => wrappedStore.fetchWrapped(selected.value.month, selected.value.year)
const generate = () => wrappedStore.generateWrapped(selected.value.month, selected.value.year)
const select = (query) => router.replace({ query })

const openPost = () => router.push(isPublished.value
    ? { name: 'blog-post', params: { slug: wrapped.value.post_slug } }
    : { name: 'blog-edit', params: { id: wrapped.value.post_id } })

// Só a troca de mês busca: sair da tela também muda a rota
watch(() => `${selected.value.year}-${selected.value.month}`, () => {
    if (route.name === 'me-wrapped') fetchSelected()
}, { immediate: true })

// Outra aba está gerando: espera ela terminar
useIntervalFn(() => {
    if (isElsewhere.value && !entry.value.isLoading) fetchSelected()
}, POLL_INTERVAL)
</script>

<template>
    <div class="max-w-2xl mx-auto px-3 sm:px-4 py-10 space-y-8">
        <button type="button" @click="router.push({ name: 'me' })"
            class="flex items-center gap-1 text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors w-fit -ml-1">
            <ChevronLeft :size="18" />
            Meu perfil
        </button>

        <header class="space-y-2">
            <h1 class="text-xl font-bold text-gray-900 dark:text-white">Wrapped do mês</h1>
            <p class="text-sm text-gray-500 dark:text-gray-400">
                Escolha um mês para criar uma playlist pública no seu Spotify, com a melhor faixa de cada álbum,
                e um rascunho de post no blog. Reviews privadas ficam de fora.
            </p>
        </header>

        <MonthPicker :month="selected.month" :year="selected.year" @select="select" />

        <section class="space-y-5 pt-6 border-t border-gray-200 dark:border-gray-800/50" :aria-label="label"
            :aria-busy="isBusy || entry.isLoading">
            <div class="space-y-1">
                <h2 class="text-lg font-bold text-gray-900 dark:text-white break-words">{{ label }}</h2>
                <p v-if="isGenerated" class="text-sm text-gray-500 dark:text-gray-400">
                    Gerado em {{ formatDate(wrapped.generated_at) }}
                </p>
                <p v-if="isCurrentMonth" class="text-sm text-gray-500 dark:text-gray-400">
                    O mês ainda não acabou: entram as reviews feitas até agora. Você pode gerar de novo depois.
                </p>
            </div>

            <div v-if="entry.loadError" class="flex flex-wrap items-center gap-3" role="alert">
                <p class="text-sm text-red-600 dark:text-red-400">{{ entry.loadError }}</p>
                <BaseButton variant="secondary" class="!px-4 !py-1.5 text-sm" @click="fetchSelected">
                    Tentar de novo
                </BaseButton>
            </div>

            <p v-else-if="!wrapped && !entry.isGenerating" class="text-sm text-gray-500 dark:text-gray-400 italic">
                Carregando...
            </p>

            <template v-else>
                <p v-if="entry.postAction" class="text-sm font-medium text-green-700 dark:text-green-400" role="status">
                    {{ POST_ACTION_MESSAGES[entry.postAction] }}
                </p>

                <ul v-if="isGenerated" class="space-y-3">
                    <li class="flex flex-wrap items-center gap-3 p-3 sm:p-4 rounded-2xl bg-white dark:bg-surfaceDark border border-gray-200 dark:border-gray-800">
                        <FilePen :size="20" class="text-primary flex-shrink-0" />
                        <div class="flex-1 min-w-[min(8rem,100%)] text-sm break-words">
                            <p class="font-bold text-gray-900 dark:text-white">{{ isPublished ? 'Post publicado' : 'Rascunho' }}</p>
                            <p class="text-gray-500 dark:text-gray-400">
                                {{ postHint }}
                            </p>
                        </div>
                        <BaseButton v-if="wrapped.post_id" class="!px-3 sm:!px-5 !py-2 text-sm !text-black"
                            :aria-label="isPublished ? 'Abrir post' : 'Abrir rascunho'" @click="openPost">
                            Abrir
                        </BaseButton>
                    </li>

                    <li class="flex flex-wrap items-center gap-3 p-3 sm:p-4 rounded-2xl bg-white dark:bg-surfaceDark border border-gray-200 dark:border-gray-800">
                        <ListMusic :size="20" class="flex-shrink-0" :class="wrapped.playlist_url ? 'text-primary' : 'text-gray-400'" />
                        <div class="flex-1 min-w-[min(8rem,100%)] text-sm break-words">
                            <p class="font-bold text-gray-900 dark:text-white">{{ wrapped.playlist_url ? 'Playlist' : 'Sem playlist' }}</p>
                            <p class="text-gray-500 dark:text-gray-400">{{ PLAYLIST_MESSAGES[wrapped.playlist_status] }}</p>
                        </div>
                        <a v-if="wrapped.playlist_url" :href="wrapped.playlist_url" target="_blank" rel="noopener noreferrer"
                            class="flex items-center gap-1.5 text-sm font-medium text-green-700 dark:text-primary hover:underline">
                            Abrir no Spotify
                            <ExternalLink :size="14" />
                        </a>
                    </li>
                </ul>

                <p v-if="entry.generateError" class="text-sm text-red-600 dark:text-red-400" role="alert">
                    {{ entry.generateError }}
                </p>

                <div class="space-y-3">
                    <BaseButton :variant="isGenerated ? 'secondary' : 'primary'" :disabled="isBusy"
                        class="flex-wrap max-w-full !px-3 sm:!px-6 disabled:opacity-60 disabled:cursor-wait" :class="{ '!text-black': !isGenerated }" @click="generate">
                        <Loader2 v-if="isBusy" :size="18" class="animate-spin" />
                        <Sparkles v-else :size="18" />
                        {{ isBusy ? 'Gerando...' : isGenerated ? 'Gerar de novo' : 'Gerar Wrapped' }}
                    </BaseButton>
                    <p v-if="isElsewhere" class="text-sm text-gray-500 dark:text-gray-400" role="status">
                        Este mês já está sendo gerado em outra aba ou aparelho. O resultado aparece aqui quando terminar.
                    </p>
                    <p v-else-if="isGenerated && !entry.isGenerating" class="text-sm text-gray-500 dark:text-gray-400">
                        {{ regenerateHint }}
                    </p>
                </div>
            </template>
        </section>
    </div>
</template>
