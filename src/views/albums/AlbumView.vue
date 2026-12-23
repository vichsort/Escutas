<script setup>
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Disc } from 'lucide-vue-next'
import { useAlbumStore } from '@/stores/albums_store'
import { useAuthStore } from '@/stores/auth_store'
import { useToast } from '@/composables/useToast'
import { calendarRoute } from '@/utils/review_day'
import AlbumCuration from '@/components/albums/AlbumCuration.vue'
import AlbumHeader from '@/components/albums/AlbumHeader.vue'
import AlbumPosts from '@/components/albums/AlbumPosts.vue'
import AlbumReviews from '@/components/albums/AlbumReviews.vue'
import AlbumTrackList from '@/components/albums/AlbumTrackList.vue'
import CreateReviewModal from '@/components/review/CreateReviewModal.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import BasePage from '@/components/ui/BasePage.vue'
import SectionTitle from '@/components/ui/SectionTitle.vue'
import PageLoader from '@/components/ui/PageLoader.vue'

const props = defineProps({
    id: { type: String, required: true }
})

const router = useRouter()
const albumStore = useAlbumStore()
const authStore = useAuthStore()
const { toastSuccess } = useToast()

const isModalOpen = ref(false)

const album = computed(() => albumStore.pageAlbum)
const details = computed(() => albumStore.pageDetails)
const isLoading = computed(() => albumStore.pageLoading.details || albumStore.pageLoading.reviews)

const notFoundMessage = computed(() => {
    const { details: detailsError, reviews: reviewsError } = albumStore.pageError
    return detailsError || reviewsError
        || 'Este álbum ainda não foi avaliado por aqui. Entre com o Spotify para abri-lo.'
})

watch(() => props.id, (id) => {
    isModalOpen.value = false
    albumStore.fetchPageReviews(id)
    // Visitante: a rota exige login, e o 401 o mandaria para a home
    if (authStore.isAuthenticated) albumStore.fetchPageDetails(id)
}, { immediate: true })

const handleReviewSuccess = (day) => {
    toastSuccess('Review publicada.')
    // Veio do calendário: volta para ver o álbum no dia
    if (day) return router.push(calendarRoute(day))
    albumStore.fetchPageReviews(props.id)
}
</script>

<template>
    <BasePage size="medium">

        <template v-if="album">
            <AlbumHeader :album="album" :community="albumStore.pageCommunity" @rate="isModalOpen = true" />

            <div class="mt-8 grid gap-10 grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_20rem]">
                <div class="space-y-10 min-w-0">
                    <AlbumReviews />
                    <AlbumPosts :album-id="id" />
                </div>

                <div class="space-y-8">
                    <AlbumCuration v-if="details?.curation" :album="details" />

                    <section class="space-y-4">
                        <SectionTitle>
                            Faixas
                        </SectionTitle>
                        <AlbumTrackList v-if="details?.tracks.length" :tracks="details.tracks" />
                        <p v-else class="text-sm text-ink-muted italic">
                            <template v-if="!authStore.isAuthenticated">Entre para ver as faixas e avaliar este álbum.</template>
                            <template v-else-if="albumStore.pageLoading.details">Carregando...</template>
                            <template v-else-if="details">Este álbum não tem faixas cadastradas.</template>
                            <template v-else>Não foi possível carregar as faixas deste álbum.</template>
                        </p>
                    </section>
                </div>
            </div>
        </template>

        <PageLoader v-else-if="isLoading" />

        <EmptyState v-else>
            <template #icon>
                <Disc :size="64" class="text-ink-faint" />
            </template>
            {{ notFoundMessage }}
        </EmptyState>

    </BasePage>

    <CreateReviewModal :is-open="isModalOpen" :album="album" @close="isModalOpen = false"
        @success="handleReviewSuccess" />
</template>
