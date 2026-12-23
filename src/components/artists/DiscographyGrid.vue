<script setup>
import SkeletonGrid from '@/components/ui/SkeletonGrid.vue'
import AlbumCard from '@/components/albums/AlbumCard.vue'
import SectionTitle from '@/components/ui/SectionTitle.vue'

defineProps({
    albums: { type: Array, default: () => [] },
    isLoading: { type: Boolean, default: false },
    artistName: { type: String, default: '' }
})

defineEmits(['album-click'])
</script>

<template>
    <section class="space-y-6">

        <SectionTitle>
            Discografia
        </SectionTitle>

        <SkeletonGrid v-if="isLoading" :count="8" />

        <div v-else-if="albums.length" class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            <AlbumCard v-for="album in albums" :key="album.spotify_album_id" :album="{
                name: album.clean_name,
                artist: artistName,
                cover_url: album.cover_url,
                id: album.spotify_album_id
            }" :is-completed="album.is_completed"
                :class="{ 'opacity-60': album.is_completed }"
                @click="$emit('album-click', album)" />
        </div>

        <div v-else class="py-12 text-center text-ink-faint text-sm">
            Nenhum álbum encontrado.
        </div>

    </section>
</template>