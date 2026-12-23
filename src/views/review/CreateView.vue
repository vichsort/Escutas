<script setup>
import { onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { LEGACY_OPTIONS } from '@/constants/review_constants'
import ReviewHeader from '@/components/review/ReviewHeader.vue'
import AlbumDetailsSidebar from '@/components/albums/AlbumDetailsSidebar.vue'
import ReviewActionFooter from '@/components/review/ReviewActionFooter.vue'
import DiscHeading from '@/components/review/DiscHeading.vue'
import TrackRatingRow from '@/components/review/TrackRatingRow.vue'
import TrackListSkeleton from '@/components/review/TrackListSkeleton.vue'
import ReviewPrivacyToggle from '@/components/review/ReviewPrivacyToggle.vue'
import { useAlbumDetails } from '@/composables/useAlbumDetails'
import { useReviewDraft } from '@/composables/useReviewDraft'
import { groupByDisc } from '@/utils/discs'
import ReviewDayNotice from '@/components/review/ReviewDayNotice.vue'
import { calendarRoute } from '@/utils/review_day'
import BasePage from '@/components/ui/BasePage.vue'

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
    listenedDay, clearListenedDay, initializeDraft, setTrackScore, toggleIgnoreTrack, submitReview
} = useReviewDraft(route.params.id)

onMounted(async () => {
    const needsFetch = !tracks.value.length || fullAlbum.value?.id !== albumId

    if (needsFetch) {
        await loadAlbum(albumId)
        if (fullAlbum.value) {
            await initializeDraft(fullAlbum.value, fullAlbum.value.tracks)
        }
    }

    if (fetchError.value) {
        setTimeout(() => router.push('/'), 3000)
    }
})

const handleSubmit = async () => {
    const day = listenedDay.value // o rascunho é apagado ao publicar
    const success = await submitReview()
    if (success) {
        router.push(day ? calendarRoute(day) : '/')
    }
}
</script>

<template>
    <BasePage>

        <div v-if="fetchError" class="flex flex-col items-center justify-center py-20 text-center">
            <h2 class="text-2xl font-bold text-danger mb-2">Ops! Algo deu errado</h2>
            <p class="text-ink-muted">{{ fetchError }}</p>
            <p class="text-sm mt-4 text-primary">Redirecionando em instantes...</p>
        </div>

        <div v-else class="flex flex-col lg:flex-row gap-12 lg:gap-16 items-start">

            <div class="flex-1 w-full space-y-10">

                <ReviewHeader v-if="fullAlbum" :album="fullAlbum" :tracks="tracks" :is-legacy-mode="isLegacyMode"
                    @update:is-legacy-mode="isLegacyMode = $event" />
                <div v-else class="space-y-4 pb-8 border-b border-line animate-pulse">
                    <div class="h-12 w-3/4 bg-fill rounded-tag"></div>
                    <div class="h-4 w-1/2 bg-fill rounded-tag"></div>
                </div>

                <div class="space-y-4">
                    <ReviewDayNotice v-if="listenedDay" :day="listenedDay" @clear="clearListenedDay" />
                    <ReviewPrivacyToggle v-model="isPrivate" />
                </div>

                <div
                    class="hidden md:flex items-center gap-4 text-xs font-bold uppercase tracking-widest text-ink-subtle px-2">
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
                                @update:score="setTrackScore"
                                @toggle-ignore="toggleIgnoreTrack" />
                        </template>
                    </template>
                </div>

                <ReviewActionFooter v-model="reviewText" :current-average="currentAverage"
                    :show-tier="!isLoadingTracks && hasValidScores" :is-submitting="isSubmitting"
                    :is-ready="!isLoadingTracks" @cancel="router.back()" @submit="handleSubmit" />

                <div v-if="submitError"
                    class="p-4 rounded-card bg-danger-soft text-danger text-sm text-center border border-danger-line">
                    {{ submitError }}
                </div>
            </div>

            <AlbumDetailsSidebar v-if="fullAlbum" :album="fullAlbum" />
            <div v-else class="hidden lg:block w-80 flex-shrink-0 space-y-6 animate-pulse">
                <div class="w-full aspect-square bg-fill rounded-card"></div>
                <div class="h-6 w-3/4 bg-fill rounded-tag"></div>
            </div>

        </div>
    </BasePage>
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