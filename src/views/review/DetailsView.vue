<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Download } from 'lucide-vue-next'
import { LEGACY_OPTIONS } from '@/constants/review_constants'
import { useReviewDetails } from '@/composables/useReviewDetails'
import { useLeaveGuard } from '@/composables/useLeaveGuard'
import { groupByDisc } from '@/utils/discs'
import ReviewHeader from '@/components/review/ReviewHeader.vue'
import ReviewActionFooter from '@/components/review/ReviewActionFooter.vue'
import ReviewGuide from '@/components/review/ReviewGuide.vue'
import ReviewExportCard from '@/components/review/ReviewExportCard.vue'
import InteractionSection from '@/components/interactions/InteractionSection.vue'
import DiscHeading from '@/components/review/DiscHeading.vue'
import TrackRatingRow from '@/components/review/TrackRatingRow.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import ConfirmModal from '@/components/ui/ConfirmModal.vue'

const route = useRoute()
const exportCardRef = ref(null)

const {
    review, artists, isLoading, isOwner, normalizedTracks,
    isDeleting, isExporting, isSaving,
    isDeleteModalOpen, isDiscardModalOpen, isLegacyMode,
    isEditing, editText, editTracks, editIsLegacy, editError, editAverage, hasValidScores,
    fetchReviewData, handleEdit, handleCancelEdit, discardEdit, handleSaveEdit, toggleIgnoreTrack, handleDelete,
    handleExport, handleBlogPost, handleTogglePrivacy, hasEditChanges
} = useReviewDetails(exportCardRef)

const { isLeaveModalOpen, closeLeaveModal } = useLeaveGuard(hasEditChanges)

onMounted(() => fetchReviewData(route.params.id))
watch(() => route.params.id, fetchReviewData)
</script>

<template>
    <div class="max-w-[1400px] mx-auto p-6 md:p-8 lg:p-12">

        <div v-if="(isLoading && !isSaving) || !review" class="flex items-center justify-center py-20">
            <div class="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-organic-spin" />
        </div>

        <div v-else class="space-y-10">

            <ReviewHeader
                :album="{
                    id: review.spotify_album_id,
                    name: review.album_name,
                    artist: review.artist_name,
                    spotify_artist_id: review.spotify_artist_id,
                    artists,
                    cover_url: review.cover_url,
                    total_tracks: normalizedTracks.length,
                    total_duration_ms: review.total_duration_ms
                }"
                :author="review.author"
                :listened-at="review.created_at"
                :tracks="normalizedTracks"
                :show-toolbar="!isEditing"
                :is-legacy-mode="isEditing ? editIsLegacy : null"
                @update:is-legacy-mode="editIsLegacy = $event"
                :is-owner="isOwner"
                :is-exporting="isExporting"
                @edit="handleEdit"
                @delete="isDeleteModalOpen = true"
                @export="handleExport"
                :is-private="review.is_private"
                @toggle-privacy="handleTogglePrivacy"
            />

            <div class="hidden md:flex items-center gap-4 text-xs font-bold uppercase tracking-widest text-gray-400 px-2">
                <span class="w-8 text-center">#</span>
                <span class="flex-1">Título</span>
                <span class="w-32 md:w-40 text-right">Nota</span>
            </div>

            <div class="space-y-1">
                <template v-for="disc in groupByDisc(isEditing ? editTracks : normalizedTracks)" :key="disc.label">
                    <DiscHeading v-if="disc.label" :label="disc.label" />
                    <TrackRatingRow
                        v-for="track in disc.tracks"
                        :key="track.id"
                        :track="track"
                        :is-legacy-mode="isEditing ? editIsLegacy : isLegacyMode"
                        :legacy-options="LEGACY_OPTIONS"
                        :readonly="!isEditing"
                        @update:score="(payload) => track.userScore = payload.score"
                        @toggle-ignore="toggleIgnoreTrack"
                    />
                </template>
            </div>

            <template v-if="isEditing">
                <ReviewActionFooter v-model="editText" :current-average="editAverage" :show-tier="hasValidScores"
                    :is-submitting="isSaving" submit-label="Salvar alterações" submitting-label="Salvando..."
                    @cancel="handleCancelEdit" @submit="handleSaveEdit" />

                <div v-if="editError"
                    class="p-4 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm text-center border border-red-100 dark:border-red-800/50">
                    {{ editError }}
                </div>
            </template>

            <ReviewGuide
                v-else
                :is-owner="isOwner"
                :review-text="review.review_text"
                @blog-post="handleBlogPost"
            />

            <!-- Até a busca começar, a store ainda tem a review da tela anterior -->
            <InteractionSection v-if="!isEditing && review.id === route.params.id" target-type="REVIEW"
                :target-id="review.id" class="max-w-3xl" />

            <section v-if="!isEditing" class="pt-4 border-t border-gray-200 dark:border-gray-800/50">
                <div class="flex items-center justify-between mb-6">
                    <h3 class="text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
                        Card de Exportação
                    </h3>
                    <BaseButton variant="secondary" @click="handleExport" :disabled="isExporting" class="text-sm px-4 py-2">
                        <Download :size="16" />
                        {{ isExporting ? 'Exportando...' : 'Baixar imagem' }}
                    </BaseButton>
                </div>
                <ReviewExportCard
                    ref="exportCardRef"
                    :review="review"
                />
            </section>

        </div>
    </div>

    <ConfirmModal
        :is-open="isDeleteModalOpen"
        title="Deletar review"
        description="Esta ação é irreversível. Tem certeza que deseja deletar esta review?"
        confirm-label="Deletar"
        variant="danger"
        :is-loading="isDeleting"
        @close="isDeleteModalOpen = false"
        @confirm="handleDelete"
    />

    <ConfirmModal
        :is-open="isDiscardModalOpen"
        title="Descartar alterações"
        description="As alterações feitas nesta review ainda não foram salvas e serão perdidas. Deseja continuar?"
        confirm-label="Descartar"
        cancel-label="Continuar editando"
        variant="danger"
        @close="isDiscardModalOpen = false"
        @confirm="discardEdit"
    />

    <ConfirmModal
        :is-open="isLeaveModalOpen"
        title="Sair sem salvar?"
        description="Há alterações nesta review que ainda não foram salvas. Se você sair agora, elas serão perdidas."
        confirm-label="Sair sem salvar"
        cancel-label="Continuar editando"
        variant="danger"
        @close="closeLeaveModal(false)"
        @confirm="closeLeaveModal(true)"
    />
</template>