<script setup>
import { computed, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { Disc } from 'lucide-vue-next'
import { useAlbumStore } from '@/stores/albums_store'
import ArtistLinks from '@/components/artists/ArtistLinks.vue'
import AlbumCommunityScore from '@/components/albums/AlbumCommunityScore.vue'
import BaseCard from '@/components/ui/BaseCard.vue'

const props = defineProps({
    album: {
        type: Object,
        required: true
    }
})

const albumStore = useAlbumStore()
const community = computed(() => albumStore.pageCommunity)

watch(() => props.album.id, (id) => albumStore.fetchPageReviews(id), { immediate: true })
</script>

<template>
    <aside class="hidden lg:block w-80 flex-shrink-0 sticky top-8 self-start space-y-6">

        <div class="relative group">
            <img v-if="album?.cover_url" :src="album.cover_url" :alt="album?.name"
                class="w-full aspect-square object-cover rounded-card shadow-overlay transition-transform duration-500 group-hover:scale-105" />
            <div v-else class="w-full aspect-square rounded-card flex items-center justify-center bg-fill">
                <Disc class="text-ink-faint" :size="72" />
            </div>
        </div>

        <div class="space-y-1">
            <h2 class="text-2xl font-bold text-ink leading-tight">
                {{ album?.name }}
            </h2>
            <p class="text-base font-medium text-ink-muted">
                <ArtistLinks :album="album"
                    link-class="hover:text-ink transition-colors" />
            </p>
        </div>

        <BaseCard class="space-y-3">
            <AlbumCommunityScore v-if="community" :community="community" />
            <p v-else-if="albumStore.pageLoading.reviews" class="text-sm text-ink-muted">
                Carregando...
            </p>
            <RouterLink :to="{ name: 'album', params: { id: album.id } }"
                class="block text-sm font-bold text-primary hover:underline">
                Ver página do álbum
            </RouterLink>
        </BaseCard>

    </aside>
</template>
