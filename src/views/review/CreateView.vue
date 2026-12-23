<script setup>
import { onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Lock } from 'lucide-vue-next'
import { LEGACY_OPTIONS } from '@/constants/review_constants'
import ReviewHeader from '@/components/review/ReviewHeader.vue'
import AlbumDetailsSidebar from '@/components/albums/AlbumDetailsSidebar.vue'
import ReviewActionFooter from '@/components/review/ReviewActionFooter.vue'
import DiscHeading from '@/components/review/DiscHeading.vue'
import TrackRatingRow from '@/components/review/TrackRatingRow.vue'
import TrackListSkeleton from '@/components/review/TrackListSkeleton.vue'
import BaseToggle from '@/components/ui/BaseToggle.vue'
import { useAlbumDetails } from '@/composables/useAlbumDetails'
import { useReviewDraft } from '@/composables/useReviewDraft'
import { groupByDisc } from '@/utils/discs'

const route = useRoute()
const router = useRouter()
const albumId = route.params.id

const {
    album: fullAlbum,
    isLoading: isLoadingTracks,
    error: fetchError,
    loadAlbum
} = useAlbumDetails()

const {
    tracks, reviewText, isLegacyMode, isPrivate, isSubmitting, error: submitError, currentAverage, hasValidScores,
    initializeDraft, toggleIgnoreTrack, submitReview
} = useReviewDraft(route.params.id)

onMounted(async () => {
    const needsFetch = !tracks.value.length || fullAlbum.value?.id !== albumId

    if (needsFetch) {
        await loadAlbum(albumId)
        if (fullAlbum.value) {
            initializeDraft(fullAlbum.value, fullAlbum.value.tracks)
        }
    }

    if (fetchError.value) {
        setTimeout(() => router.push('/'), 3000)
    }
})

const handleSubmit = async () => {
    const success = await submitReview()
    if (success) {
        router.push('/')
    }
}
</script>

<template>
    <div class="max-w-[1400px] mx-auto p-6 md:p-8 lg:p-12">

        <div v-if="fetchError" class="flex flex-col items-center justify-center py-20 text-center">
            <h2 class="text-2xl font-bold text-red-500 mb-2">Ops! Algo deu errado</h2>
            <p class="text-gray-500">{{ fetchError }}</p>
            <p class="text-sm mt-4 text-primary">Redirecionando em instantes...</p>
        </div>

        <div v-else class="flex flex-col lg:flex-row gap-12 lg:gap-16 items-start">

            <div class="flex-1 w-full space-y-10">

                <ReviewHeader v-if="fullAlbum" :album="fullAlbum" :tracks="tracks" :is-legacy-mode="isLegacyMode"
                    @update:is-legacy-mode="isLegacyMode = $event" />
                <div v-else class="space-y-4 pb-8 border-b border-gray-200 dark:border-gray-800/50 animate-pulse">
                    <div class="h-12 w-3/4 bg-gray-200 dark:bg-surfaceDark rounded"></div>
                    <div class="h-4 w-1/2 bg-gray-200 dark:bg-surfaceDark rounded"></div>
                </div>

                <div class="flex items-center gap-3">
                    <Lock :size="16" class="text-gray-400" />
                    <span class="text-sm font-medium text-gray-500 dark:text-gray-400">Review privada</span>
                    <BaseToggle variant="switch" :model-value="isPrivate" @update:model-value="isPrivate = $event" />
                </div>

                <div
                    class="hidden md:flex items-center gap-4 text-xs font-bold uppercase tracking-widest text-gray-400 px-2">
                    <span class="w-8 text-center">#</span>
                    <span class="flex-1">Título</span>
                    <span class="w-32 md:w-40 text-right">Avaliação</span>
                </div>

                <div class="space-y-1">
                    <TrackListSkeleton v-if="isLoadingTracks" :count="10" />

                    <template v-else>
                        <template v-for="disc in groupByDisc(tracks)" :key="disc.label">
                            <DiscHeading v-if="disc.label" :label="disc.label" />
                            <TrackRatingRow v-for="track in disc.tracks" :key="track.id" :track="track"
                                :is-legacy-mode="isLegacyMode" :legacy-options="LEGACY_OPTIONS"
                                @update:score="(payload) => track.userScore = payload.score"
                                @toggle-ignore="toggleIgnoreTrack" />
                        </template>
                    </template>
                </div>

                <ReviewActionFooter v-model="reviewText" :current-average="currentAverage"
                    :show-tier="!isLoadingTracks && hasValidScores" :is-submitting="isSubmitting"
                    :is-ready="!isLoadingTracks" @cancel="router.back()" @submit="handleSubmit" />

                <div v-if="submitError"
                    class="p-4 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm text-center border border-red-100 dark:border-red-800/50">
                    {{ submitError }}
                </div>
            </div>

            <AlbumDetailsSidebar v-if="fullAlbum" :album="fullAlbum" />
            <div v-else class="hidden lg:block w-80 flex-shrink-0 space-y-6 animate-pulse">
                <div class="w-full aspect-square bg-gray-200 dark:bg-surfaceDark rounded-xl"></div>
                <div class="h-6 w-3/4 bg-gray-200 dark:bg-surfaceDark rounded"></div>
            </div>

        </div>
    </div>
</template>

<style scoped>
.v-enter-active,
.v-leave-active {
    transition: opacity 0.3s ease;
}

.v-enter-from,
.v-leave-to {
    opacity: 0;
}
</style>