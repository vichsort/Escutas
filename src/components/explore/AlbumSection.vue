<script setup>
import { useRouter } from 'vue-router'
import { getTier } from '@/utils/review_scores'
import AlbumCard from '@/components/albums/AlbumCard.vue'
import ExploreSection from '@/components/explore/ExploreSection.vue'
import TierBadge from '@/components/review/TierBadge.vue'
import SkeletonGrid from '@/components/ui/SkeletonGrid.vue'

// Título, erro e o resto vão direto para o ExploreSection
defineProps({
    // Com average_score, mostra a nota da comunidade; com reason, o motivo da indicação
    albums: { type: Array, required: true },
    countLabel: { type: Function, default: null }
})

const router = useRouter()

const openAlbum = (album) => router.push({ name: 'album', params: { id: album.id } })
</script>

<template>
    <ExploreSection :items="albums">
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            <AlbumCard v-for="album in albums" :key="album.id" :album="album" @click="openAlbum(album)">
                <template #footer>
                    <div v-if="album.average_score != null" class="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
                        <TierBadge :average="album.average_score" class="flex-shrink-0"
                            :title="`Classe ${getTier(album.average_score)} para a comunidade`" />
                        <span class="font-black tabular-nums text-gray-900 dark:text-white">
                            {{ album.average_score.toFixed(1) }}
                        </span>
                        <span v-if="countLabel" class="text-xs text-gray-500 dark:text-gray-400">
                            {{ countLabel(album.review_count) }}
                        </span>
                    </div>
                    <p v-if="album.reason" class="mt-1 text-xs text-gray-500 dark:text-gray-400">{{ album.reason }}</p>
                </template>
            </AlbumCard>
        </div>

        <template #skeleton>
            <SkeletonGrid :count="5" />
        </template>
    </ExploreSection>
</template>
