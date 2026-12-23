<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { BookOpen, Disc, PenLine } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth_store'
import { writeAboutRoute } from '@/constants/link_constants'
import { formatAlbumDuration, getReleaseYear } from '@/utils/formatters'
import ArtistLinks from '@/components/artists/ArtistLinks.vue'
import AlbumCommunityScore from '@/components/albums/AlbumCommunityScore.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import PageTitle from '@/components/ui/PageTitle.vue'
import SectionTitle from '@/components/ui/SectionTitle.vue'
import BackButton from '@/components/ui/BackButton.vue'

const props = defineProps({
    // Com as faixas, ou só o resumo enquanto elas não chegam (e sempre, para o visitante)
    album: { type: Object, required: true },
    community: { type: Object, default: null }
})

defineEmits(['rate'])

const router = useRouter()
const authStore = useAuthStore()

const writePost = () => {
    const { id, name, cover_url: coverUrl } = props.album
    router.push(writeAboutRoute({ type: 'ALBUM', id, name }, coverUrl))
}

// Só o que é conhecido: álbum customizado não tem ano, e o resumo não tem faixas
const details = computed(() => {
    const { release_date, tracks } = props.album
    return [
        getReleaseYear(release_date),
        tracks?.length && (tracks.length === 1 ? '1 música' : `${tracks.length} músicas`),
        tracks?.some(t => t.duration_ms) && formatAlbumDuration(tracks)
    ].filter(Boolean).join(' • ')
})
</script>

<template>
    <div class="flex flex-col gap-6 pb-8 border-b border-line">

        <BackButton />

        <div class="flex flex-col md:flex-row md:items-end gap-6 md:gap-8">
            <div class="w-48 h-48 lg:w-56 lg:h-56 flex-shrink-0 rounded-card overflow-hidden shadow-overlay bg-fill">
                <img v-if="album.cover_url" :src="album.cover_url" :alt="album.name" class="w-full h-full object-cover" />
                <div v-else class="w-full h-full flex items-center justify-center">
                    <Disc class="text-ink-faint" :size="56" />
                </div>
            </div>

            <div class="flex-1 min-w-0 space-y-4">
                <SectionTitle as="span">
                    Álbum
                </SectionTitle>

                <PageTitle size="hero">
                    {{ album.name }}
                </PageTitle>

                <p class="text-sm font-medium text-ink-soft">
                    <ArtistLinks :album="album" link-class="font-bold text-ink" />
                    <template v-if="details"> • {{ details }}</template>
                </p>

                <div class="flex flex-wrap items-end justify-between gap-4">
                    <AlbumCommunityScore v-if="community" :community="community" />

                    <div v-if="authStore.isAuthenticated" class="flex flex-wrap gap-2">
                        <BaseButton variant="secondary" @click="writePost" size="md">
                            <BookOpen :size="16" />
                            Escrever sobre este disco
                        </BaseButton>
                        <BaseButton v-if="album.tracks?.length" @click="$emit('rate')" size="md">
                            <PenLine :size="16" />
                            Avaliar
                        </BaseButton>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>
