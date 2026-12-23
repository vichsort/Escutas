<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { BookOpen, ChevronLeft, Disc, PenLine } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth_store'
import { writeAboutRoute } from '@/constants/link_constants'
import { formatAlbumDuration, getReleaseYear } from '@/utils/formatters'
import ArtistLinks from '@/components/artists/ArtistLinks.vue'
import AlbumCommunityScore from '@/components/albums/AlbumCommunityScore.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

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
    <div class="flex flex-col gap-6 pb-8 border-b border-gray-200 dark:border-gray-800/50">

        <button @click="router.back()"
            class="flex items-center gap-1 text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors w-fit -ml-1">
            <ChevronLeft :size="18" />
            Voltar
        </button>

        <div class="flex flex-col md:flex-row md:items-end gap-6 md:gap-8">
            <div class="w-48 h-48 lg:w-56 lg:h-56 flex-shrink-0 rounded-xl overflow-hidden shadow-xl bg-gray-200 dark:bg-gray-800">
                <img v-if="album.cover_url" :src="album.cover_url" :alt="album.name" class="w-full h-full object-cover" />
                <div v-else class="w-full h-full flex items-center justify-center">
                    <Disc class="text-gray-400 dark:text-gray-600" :size="56" />
                </div>
            </div>

            <div class="flex-1 min-w-0 space-y-4">
                <span class="text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
                    Álbum
                </span>

                <h1
                    class="text-3xl md:text-4xl lg:text-5xl font-black text-gray-900 dark:text-white tracking-tighter leading-none break-words">
                    {{ album.name }}
                </h1>

                <p class="text-sm font-medium text-gray-600 dark:text-gray-300">
                    <ArtistLinks :album="album" link-class="font-bold text-gray-900 dark:text-white" />
                    <template v-if="details"> • {{ details }}</template>
                </p>

                <div class="flex flex-wrap items-end justify-between gap-4">
                    <AlbumCommunityScore v-if="community" :community="community" />

                    <div v-if="authStore.isAuthenticated" class="flex flex-wrap gap-2">
                        <BaseButton variant="secondary" @click="writePost" class="text-sm">
                            <BookOpen :size="16" />
                            Escrever sobre este disco
                        </BaseButton>
                        <BaseButton v-if="album.tracks?.length" @click="$emit('rate')" class="text-sm">
                            <PenLine :size="16" />
                            Avaliar
                        </BaseButton>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>
