<script setup>
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { Library, Loader2 } from 'lucide-vue-next'
import { DEFAULT_FILTERS, useLibrary } from '@/composables/useLibrary'
import { filtersFromQuery, useLibraryUrl } from '@/composables/useLibraryUrl'
import { usePreferencesStore } from '@/stores/preferences_store'
import { useDraftsStore } from '@/stores/drafts_store'
import { latestPerAlbum } from '@/utils/tierlist'
import LibraryFilters from '@/components/library/LibraryFilters.vue'
import ViewModeToggle from '@/components/ui/ViewModeToggle.vue'
import DraftsGoToCard from '@/components/library/DraftsGoToCard.vue'
import ReviewListItem from '@/components/review/ReviewListItem.vue'
import TierlistBoard from '@/components/me/TierlistBoard.vue'
import TierlistExport from '@/components/me/TierlistExport.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import SkeletonGrid from '@/components/ui/SkeletonGrid.vue'
import EmptyState from '@/components/ui/EmptyState.vue'

const VIEW_MODES = ['grid', 'list', 'tierlist']

const route = useRoute()
const preferences = usePreferencesStore()
const draftsStore = useDraftsStore()

const isTierlist = computed(() => preferences.libraryViewMode === 'tierlist')
// Fora da grade, o que não é a tierlist em si aparece em linhas
const rowMode = computed(() => preferences.libraryViewMode === 'grid' ? 'grid' : 'list')

const {
    reviews,
    isLoading,
    isLoadingMore,
    error,
    loadMoreError,
    pagination,
    filters,
    fetchReviews,
    loadMore,
    updateFilters
} = useLibrary('me', 20, { wholeList: isTierlist, initialFilters: filtersFromQuery(route.query) })

useLibraryUrl(filters, updateFilters)

const isFiltered = computed(() => !!(filters.search.trim() || filters.tier || filters.is_private))

// Na tierlist, cada álbum fica na classe da review mais recente, e só então o tier filtra:
// um álbum que caiu de S para A não aparece ao filtrar por S
const tierlistReviews = computed(() => {
    const latest = latestPerAlbum(reviews.value)
    return filters.tier ? latest.filter(review => review.tier === filters.tier) : latest
})

const total = computed(() => isTierlist.value ? tierlistReviews.value.length : pagination.total)
const totalLabel = computed(() => {
    const noun = isTierlist.value
        ? (total.value === 1 ? 'álbum' : 'álbuns')
        : (total.value === 1 ? 'review' : 'reviews')
    return isFiltered.value ? `${noun} com os filtros atuais` : `${noun} na sua biblioteca`
})
const isEmpty = computed(() => isTierlist.value ? !tierlistReviews.value.length : !reviews.value.length)

// Rascunho não tem nota nem privacidade definidas: com um filtro ligado, ele não é resultado
const showDrafts = computed(() => draftsStore.allDrafts.length > 0 && !isFiltered.value)

onMounted(fetchReviews)
</script>

<template>
    <div class="p-4 md:p-8 pb-24 max-w-7xl mx-auto space-y-8">

        <header class="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
                <h1 class="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                    <Library class="text-primary flex-shrink-0" />
                    Sua Biblioteca
                </h1>
                <p class="text-gray-500 dark:text-gray-400 mt-2" aria-live="polite">
                    <template v-if="isLoading">Carregando...</template>
                    <template v-else-if="!error">
                        <span class="font-bold text-gray-900 dark:text-white">{{ total }}</span>
                        {{ totalLabel }}
                    </template>
                </p>
            </div>

            <div class="w-full lg:flex-1 lg:max-w-2xl">
                <LibraryFilters :filters="filters" :show-sort="!isTierlist" @update="updateFilters">
                    <template #actions>
                        <ViewModeToggle v-model="preferences.libraryViewMode" :modes="VIEW_MODES" />
                    </template>
                </LibraryFilters>
            </div>
        </header>

        <section>
            <SkeletonGrid v-if="isLoading" :count="isTierlist ? 6 : 10" :view-mode="rowMode" />

            <div v-else-if="error" class="flex flex-col items-center gap-4 py-20" role="alert">
                <p class="text-red-600 dark:text-red-400">{{ error }}</p>
                <BaseButton variant="secondary" @click="fetchReviews">Tentar de novo</BaseButton>
            </div>

            <template v-else>
                <div v-if="isTierlist && !isEmpty" class="space-y-4">
                    <DraftsGoToCard v-if="showDrafts" :count="draftsStore.allDrafts.length" view-mode="list" />
                    <TierlistExport :reviews="reviews" :tier="filters.tier"
                        :detail="filters.search.trim() && `“${filters.search.trim()}”`" filename="tierlist.png" />
                    <TierlistBoard :reviews="tierlistReviews" :tier="filters.tier" />
                </div>

                <div v-else-if="!isEmpty || showDrafts" :class="[
                    rowMode === 'grid'
                        ? 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6'
                        : 'flex flex-col gap-2'
                ]">
                    <DraftsGoToCard v-if="showDrafts" :count="draftsStore.allDrafts.length" :view-mode="rowMode" />
                    <ReviewListItem v-for="review in reviews" :key="review.id" :review="review" :view-mode="rowMode" />
                </div>

                <EmptyState v-if="isEmpty">
                    <template #icon>
                        <Library :size="64" class="text-gray-300 dark:text-gray-700" />
                    </template>
                    <template v-if="isFiltered">
                        Nenhum resultado encontrado para os filtros atuais.
                        <button type="button" class="block mx-auto mt-3 text-sm underline"
                            @click="updateFilters(DEFAULT_FILTERS)">
                            Limpar busca e filtros
                        </button>
                    </template>
                    <template v-else>
                        Sua biblioteca está vazia. Vá em "Buscar" para começar!
                    </template>
                </EmptyState>
            </template>

            <div v-if="pagination.has_next" class="flex flex-col items-center gap-3 mt-12">
                <p v-if="loadMoreError" class="text-sm text-red-600 dark:text-red-400" role="alert">{{ loadMoreError }}</p>
                <BaseButton variant="secondary" @click="loadMore" :disabled="isLoadingMore" class="min-w-[200px]">
                    <Loader2 v-if="isLoadingMore" class="animate-spin" :size="20" />
                    {{ isLoadingMore ? 'Carregando...' : loadMoreError ? 'Tentar de novo' : 'Carregar Mais' }}
                </BaseButton>
            </div>
        </section>

    </div>
</template>
