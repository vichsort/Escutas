<script setup>
import { watch, computed, nextTick } from 'vue'
import { Disc, X, Loader2, Maximize2 } from 'lucide-vue-next'
import { useRouter } from 'vue-router'
import { LEGACY_OPTIONS } from '@/constants/review_constants'
import BaseModal from '@/components/ui/BaseModal.vue'
import ReviewModeToggle from '@/components/review/ReviewModeToggle.vue'
import ReviewPrivacyToggle from '@/components/review/ReviewPrivacyToggle.vue'
import ReviewDayNotice from '@/components/review/ReviewDayNotice.vue'
import TrackListSkeleton from '@/components/review/TrackListSkeleton.vue'
import TierBadge from '@/components/review/TierBadge.vue'
import DiscHeading from '@/components/review/DiscHeading.vue'
import TrackRatingRow from '@/components/review/TrackRatingRow.vue'
import { useAlbumDetails } from '@/composables/useAlbumDetails'
import { useReviewDraft } from '@/composables/useReviewDraft'
import { groupByDisc } from '@/utils/discs'
import IconButton from '@/components/ui/IconButton.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const props = defineProps({
    isOpen: Boolean,
    album: Object
})

const emit = defineEmits(['close', 'success'])

const {
    album: fullAlbum,
    isLoading: isLoadingTracks,
    error: fetchError,
    loadAlbum
} = useAlbumDetails()

const { 
    tracks, reviewText, isLegacyMode, isPrivate, isSubmitting, error: submitError, currentAverage, hasValidScores,
    listenedDay, clearListenedDay, initializeDraft, setTrackScore, toggleIgnoreTrack, submitReview 
} = useReviewDraft(() => props.album?.id)

const router = useRouter()

const handleExpand = async () => {
    handleClose()
    await nextTick()
    if (props.album?.id) {
        router.push({ name: 'create-review', params: { id: props.album.id } })
    }
}

const combinedError = computed(() => fetchError.value || submitError.value)

watch(() => props.isOpen, async (isOpen) => {
    if (isOpen && props.album?.id) {
        await loadAlbum(props.album.id)
        
        if (fullAlbum.value?.tracks) {
            await initializeDraft(fullAlbum.value, fullAlbum.value.tracks)
        }
    }
})

const handleClose = () => emit('close')

const handleSubmit = async () => {
    const day = listenedDay.value // o rascunho é apagado ao publicar
    // Passamos os dados básicos do álbum para o composable montar o payload
    const success = await submitReview(props.album)
    if (success) {
        emit('success', day)
        handleClose()
    }
}
</script>

<template>
    <BaseModal :is-open="isOpen" @close="handleClose">

        <template #header>
            <div class="flex flex-col gap-4">
                <div class="flex items-start justify-between">
                    <div class="flex items-center gap-4">
                        <img v-if="album?.cover_url" :src="album.cover_url"
                            class="w-16 h-16 rounded-tag shadow-raised object-cover" :alt="album?.name" />
                        <div v-else
                            class="w-16 h-16 flex-shrink-0 rounded-tag flex items-center justify-center bg-fill">
                            <Disc class="text-ink-faint" :size="28" />
                        </div>
                        <div>
                            <h2 class="text-xl font-bold leading-tight truncate text-ink">{{
                                album?.name }}</h2>
                            <p class="text-sm text-ink-muted">{{ album?.artist }}</p>
                        </div>
                    </div>

                    <div class="flex items-center gap-1">
                        <IconButton @click="handleExpand" title="Expandir para tela cheia">
                            <Maximize2 :size="20" />
                        </IconButton>
                        
                        <IconButton @click="handleClose" title="Fechar">
                            <X :size="24" />
                        </IconButton>
                    </div>
                </div>

                <ReviewModeToggle v-model="isLegacyMode" />
                <ReviewDayNotice v-if="listenedDay" :day="listenedDay" @clear="clearListenedDay" />
            </div>
        </template>

        <template #default>
            <div class="space-y-6">

                <TrackListSkeleton v-if="isLoadingTracks" :count="album?.total_tracks || 8" />

                <div v-else class="space-y-1">
                    <template v-for="disc in groupByDisc(tracks)" :key="disc.label">
                        <DiscHeading v-if="disc.label" :label="disc.label" />
                        <TrackRatingRow v-for="track in disc.tracks" :key="track.id" :track="track"
                            :is-legacy-mode="isLegacyMode" :legacy-options="LEGACY_OPTIONS"
                            @update:score="setTrackScore"
                            @toggle-ignore="toggleIgnoreTrack" />
                    </template>

                    <div class="mt-8 pt-6 border-t border-line">
                        <textarea v-model="reviewText" rows="4" placeholder="O que você achou do álbum?"
                            class="w-full p-4 rounded-card outline-none resize-none transition-all border
                                   bg-canvas border-line text-ink focus:border-primary focus:ring-1 focus:ring-primary placeholder-ink-subtle"></textarea>
                        <ReviewPrivacyToggle v-model="isPrivate" class="mt-4" />
                    </div>
                </div>

                <div v-if="combinedError"
                    class="p-3 rounded-control text-sm border text-center bg-danger-soft text-danger border-danger-line">
                    {{ combinedError }}
                </div>
            </div>
        </template>

        <template #footer>
            <div class="mr-auto flex items-center gap-2">
                <span class="text-sm uppercase font-bold text-ink-subtle">Média:</span>
                <span class="text-2xl font-black text-ink">{{ currentAverage }}</span>
                <TierBadge v-if="!isLoadingTracks && hasValidScores" :average="currentAverage" />
            </div>

            <BaseButton variant="ghost" size="md" @click="handleClose">
                Cancelar
            </BaseButton>

            <BaseButton size="md" @click="handleSubmit" :disabled="isSubmitting || isLoadingTracks">
                <Loader2 v-if="isSubmitting" class="animate-spin" :size="18" />
                {{ isSubmitting ? 'Publicando...' : 'Publicar Review' }}
            </BaseButton>
        </template>

    </BaseModal>
</template>