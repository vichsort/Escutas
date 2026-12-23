<script setup>
import { computed, ref, watch } from 'vue'
import { Disc } from 'lucide-vue-next'
import { useAlbumStore } from '@/stores/albums_store'
import { useAuthStore } from '@/stores/auth_store'
import { useToast } from '@/composables/useToast'
import AlbumCuration from '@/components/albums/AlbumCuration.vue'
import AlbumHeader from '@/components/albums/AlbumHeader.vue'
import AlbumPosts from '@/components/albums/AlbumPosts.vue'
import AlbumReviews from '@/components/albums/AlbumReviews.vue'
import AlbumTrackList from '@/components/albums/AlbumTrackList.vue'
import CreateReviewModal from '@/components/review/CreateReviewModal.vue'
import EmptyState from '@/components/ui/EmptyState.vue'

const props = defineProps({
    id: { type: String, required: true }
})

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

const handleReviewSuccess = () => {
    toastSuccess('Review publicada.')
    albumStore.fetchPageReviews(props.id)
}
</script>

<template>
    <div class="max-w-6xl mx-auto p-6 md:p-8 lg:p-12">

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
                        <h2 class="text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
                            Faixas
                        </h2>
                        <AlbumTrackList v-if="details?.tracks.length" :tracks="details.tracks" />
                        <p v-else class="text-sm text-gray-500 dark:text-gray-400 italic">
                            <template v-if="!authStore.isAuthenticated">Entre para ver as faixas e avaliar este álbum.</template>
                            <template v-else-if="albumStore.pageLoading.details">Carregando...</template>
                            <template v-else-if="details">Este álbum não tem faixas cadastradas.</template>
                            <template v-else>Não foi possível carregar as faixas deste álbum.</template>
                        </p>
                    </section>
                </div>
            </div>
        </template>

        <div v-else-if="isLoading" class="flex items-center justify-center py-20">
            <div class="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-organic-spin" />
        </div>

        <EmptyState v-else>
            <template #icon>
                <Disc :size="64" class="text-gray-300 dark:text-gray-700" />
            </template>
            {{ notFoundMessage }}
        </EmptyState>

    </div>

    <CreateReviewModal :is-open="isModalOpen" :album="album" @close="isModalOpen = false"
        @success="handleReviewSuccess" />
</template>
