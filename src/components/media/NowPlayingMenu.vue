<script setup>
import { computed, ref, shallowRef } from 'vue'
import { BookOpen, ChevronDown, Disc, Loader2, Lock, Mic2, PenTool, RotateCw } from 'lucide-vue-next'
import { useDraftsStore } from '@/stores/drafts_store'
import { useAlbumContext } from '@/composables/useAlbumContext'
import { formatDate, getPostDate } from '@/utils/formatters'
import { getUserName } from '@/utils/users'
import ContextMenu from '@/components/ui/ContextMenu.vue'
import ContextMenuItem from '@/components/ui/ContextMenuItem.vue'
import TierBadge from '@/components/review/TierBadge.vue'

const MAX_REVIEWS = 3

const emit = defineEmits(['rate'])

const draftsStore = useDraftsStore()
const {
    ownReviews, community, posts, postsTotal, isLoading, isLoadingMore, error, load, loadMorePosts
} = useAlbumContext()

const menu = ref(null)
// Cópia de quando o menu abriu: se a música mudar, ele continua falando do mesmo disco
const track = shallowRef(null)

const album = computed(() => track.value?.album)
const albumRoute = computed(() => ({ name: 'album', params: { id: album.value.id } }))

const rateLabel = computed(() => {
    if (draftsStore.drafts[album.value.id]) return 'Continuar rascunho'
    return ownReviews.value.length ? 'Avaliar de novo' : 'Avaliar álbum'
})

const communityHint = computed(() => {
    if (!community.value) return 'Faixas e reviews da comunidade'
    const { review_count: count, average_score: average } = community.value
    if (!count) return 'Sem reviews públicas ainda'
    return `${count} ${count === 1 ? 'review pública' : 'reviews públicas'} · média ${average.toFixed(1)}`
})

const start = (nowPlaying) => {
    track.value = nowPlaying
    load(nowPlaying)
}

const open = (event, nowPlaying) => {
    start(nowPlaying)
    menu.value.open(event)
}

const toggle = (event, nowPlaying) => {
    if (menu.value.isOpen) menu.value.close()
    else open(event, nowPlaying)
}

defineExpose({ open, toggle, isOpen: computed(() => menu.value?.isOpen ?? false) })
</script>

<template>
    <ContextMenu ref="menu" :label="`Opções de ${track?.track_name}`" :reserved-height="480">
        <div class="px-3 pt-2 pb-2.5 mb-1 border-b border-gray-100 dark:border-gray-800">
            <p class="truncate text-sm font-bold">{{ track.track_name }}</p>
            <p class="truncate text-xs text-gray-500 dark:text-gray-400">{{ album.name }}</p>
        </div>

        <ContextMenuItem :icon="PenTool" @click="emit('rate', album)">{{ rateLabel }}</ContextMenuItem>
        <ContextMenuItem :icon="Disc" :to="albumRoute">
            Abrir álbum
            <template #hint>{{ communityHint }}</template>
        </ContextMenuItem>
        <ContextMenuItem v-for="artist in track.artists" :key="artist.id" :icon="Mic2"
            :to="{ name: 'artist', params: { id: artist.id } }">
            Abrir {{ artist.name }}
        </ContextMenuItem>

        <!-- O que depende da API fica embaixo: ao chegar, não empurra os itens de cima -->
        <div v-if="isLoading" role="status" class="mt-1 border-t border-gray-100 dark:border-gray-800 px-3 py-3 space-y-3">
            <span class="sr-only">Carregando suas reviews e posts do blog</span>
            <div v-for="i in 2" :key="i" class="h-4 rounded bg-gray-200 dark:bg-gray-800 animate-pulse"
                :class="{ 'w-2/3': i === 2 }" />
        </div>

        <template v-else>
            <div v-if="ownReviews.length" role="group" aria-label="Suas reviews"
                class="mt-1 pt-1 border-t border-gray-100 dark:border-gray-800">
                <p aria-hidden="true" class="px-3 py-1.5 text-xs font-bold text-gray-500 dark:text-gray-400">Suas reviews</p>
                <ContextMenuItem v-for="review in ownReviews.slice(0, MAX_REVIEWS)" :key="review.id"
                    :to="{ name: 'review-details', params: { id: review.id } }">
                    {{ formatDate(review.created_at) }}
                    <template #end>
                        <Lock v-if="review.is_private" :size="12" class="flex-shrink-0 text-gray-400" aria-label="Privada" />
                        <span class="text-sm font-bold tabular-nums">{{ review.average_score.toFixed(1) }}</span>
                        <TierBadge :average="review.average_score" class="!w-6 !h-6 !text-xs" />
                    </template>
                </ContextMenuItem>
                <ContextMenuItem v-if="ownReviews.length > MAX_REVIEWS" :icon="ChevronDown" :to="albumRoute">
                    Ver todas na página do álbum
                </ContextMenuItem>
            </div>

            <div v-if="posts.length" role="group" aria-label="No blog"
                class="mt-1 pt-1 border-t border-gray-100 dark:border-gray-800">
                <p aria-hidden="true" class="px-3 py-1.5 text-xs font-bold text-gray-500 dark:text-gray-400">No blog</p>
                <ContextMenuItem v-for="post in posts" :key="post.id" :icon="BookOpen"
                    :to="{ name: 'blog-post', params: { slug: post.slug } }">
                    {{ post.title }}
                    <template #hint>por {{ getUserName(post.author) }} · {{ formatDate(getPostDate(post)) }}</template>
                </ContextMenuItem>
                <ContextMenuItem v-if="posts.length < postsTotal" :icon="isLoadingMore ? Loader2 : ChevronDown" keep-open
                    @click="loadMorePosts">
                    {{ isLoadingMore ? 'Carregando...' : `Mostrar mais (${postsTotal - posts.length})` }}
                </ContextMenuItem>
            </div>

            <div v-if="error" class="mt-1 pt-1 border-t border-gray-100 dark:border-gray-800">
                <p role="alert" class="px-3 py-1.5 text-xs text-gray-500 dark:text-gray-400">{{ error }}</p>
                <ContextMenuItem :icon="RotateCw" keep-open @click="load(track)">Tentar de novo</ContextMenuItem>
            </div>
        </template>
    </ContextMenu>
</template>
