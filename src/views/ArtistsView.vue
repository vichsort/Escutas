<script setup>
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useArtistStore } from '@/stores/artists_store'
import ArtistHeader from '@/components/artists/ArtistHeader.vue'
import DiscographyGrid from '@/components/artists/DiscographyGrid.vue'

const route = useRoute()
const router = useRouter()
const artistStore = useArtistStore()

const artistId = route.params.id

const artist = computed(() => artistStore.currentDiscography?.artist)
const stats = computed(() => artistStore.currentDiscography?.stats)
const discography = computed(() => artistStore.currentDiscography?.discography ?? [])

onMounted(() => {
    artistStore.fetchDiscography(artistId)
})

const isLoading = computed(() => artistStore.isLoading.discography)
const error = computed(() => artistStore.error)

const handleAlbumClick = (album) => {
    router.push({ name: 'album', params: { id: album.spotify_album_id } })
}
</script>

<template>
    <div class="max-w-[1400px] mx-auto p-6 md:p-8 lg:p-12">

        <div v-if="error" class="flex flex-col items-center justify-center py-20 text-center">
            <h2 class="text-2xl font-bold text-red-500 mb-2">Ops! Algo deu errado</h2>
            <p class="text-gray-500">{{ error }}</p>
        </div>

        <template v-else>
            <ArtistHeader v-if="artist && stats" :artist="artist" :stats="stats" />

            <div class="mt-10">
                <DiscographyGrid :albums="discography" :artist-name="artist?.name ?? ''" :is-loading="isLoading"
                    @album-click="handleAlbumClick" />
            </div>
        </template>

    </div>
</template>